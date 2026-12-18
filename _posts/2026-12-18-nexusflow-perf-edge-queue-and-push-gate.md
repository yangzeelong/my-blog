---
layout: post
title: "边队列的槽位跨行、Push 每次都要拿锁：两个改动换 19.5% 注入吞吐"
date: 2026-12-18 15:00:00 +0800
description: "NexusFlow 这一轮只动了两处内存布局与准入逻辑：边队列槽位从 72 B/16 B 对齐改成 payload 环加元数据数组，注入路径把两次互斥量换成单原子字并缓存名字解析。附两个只有评审才发现的并发坑。"
categories: [projects]
series: "NexusFlow"
tags: [C++, NexusFlow, 性能优化, 并发, Cache Line]
---

> 这一轮没有改调度模型，也没有加线程。两处改动，一处动内存布局，一处动准入逻辑：
> 注入路径（`Pipeline::Push`）从 3.30M 提到 3.94M msg/s（+19.5%），`try` 档 +22.1%；
> 默认线性链在浅队列档 +5.8%，扇出 +8.4%。
>
> 决策记录在仓库 [docs/adr](https://github.com/yangzeelong/Nexusflow/tree/master/docs/adr) 的 0010、0011 两页。

## 0. 先看结果

| 配置 | 改前 | 改后 | 变化 |
| --- | --- | --- | --- |
| inject 6 / cap 64 / `block` | 3.30 M msg/s，1.76 µs/msg | **3.94 M，1.47 µs** | **+19.5%**（CPU −16.5%） |
| inject 6 / cap 64 / `try` | 3.53 M，1.69 µs | **4.32 M，1.38 µs** | **+22.1%**（CPU −18.4%） |
| diamond 2 / cap 64 | 5.75 M | **6.24 M** | +8.4% |
| linear 6 / cap 8 | 3.24 M | 3.43 M | +5.8% |
| linear 6 / cap 64 | 3.15 M | 3.29 M | +4.3%（CPU/msg 1.82 → 1.73 µs） |
| linear 6 / cap 64 / pool 4 | 3.70 M | 3.84 M | +3.6% |

测量协议（每个数字都能追到一次运行）：

| 项 | 值 |
| --- | --- |
| 机器 | i7-14700KF，28 逻辑核（8 P + 12 E） |
| 系统 / 工具链 | Windows 11 / MSVC 19.4x Release x64 |
| 绑核 | `--cpus 8`（前 8 个逻辑核 = 4 个 P 核） |
| 窗口 | 每组 5 s × 3 次，取中位 |
| 对比方式 | 基线二进制与改后二进制**交替**跑，多轮取均值 |
| 噪声 | 同配置单次波动 5–16%，所以只看同轮内的 A/B |

---

## 案例一：边队列的槽位，一个 `Message` 要占两行

### 问题

`SpscQueue` 是每条边的环形队列，一个模块写、一个模块读。它的槽位长这样：

```cpp
struct Slot {
    aligned_storage<sizeof(T), alignof(T)>::type storage;  // Message: 56 B
    std::atomic<std::uint64_t> seq;                        // 8 B
    std::atomic<std::uint8_t> claim;                       // 1 B
};
```

`sizeof(Message) == 56`、`sizeof(Slot) == 72`。看起来还算紧凑，问题是**对齐**：`new Slot[]` 只保证
`max_align_t`（16 字节），而 72 不是 64 的倍数。于是第 2 个槽的 payload 起点落在 cache line 内偏移 8，
一个 56 B 的 `Message` 从偏移 8 开始铺，正好压到下一行——**每次入队/出队都要碰两条 cache line**。

一条 6 模块线性链上，一条消息要过 5 条边，也就是 5 次跨核交接，每次都多搬一行。这不是算法问题，
是布局问题。

### 改法

把「数据」和「环的记账」拆开（structure of arrays）：

- payload 单独成环，基址**手工对齐到 64 B**。C++14 没有 aligned new，所以按 `count * stride + 63`
  超额分配，再对指针取整；释放的永远是最初那个块，对齐指针只是视图。
- `seq` / `claim` 挪进 16 B 的 `SlotMeta[]`。它们只在 overwrite-oldest（丢弃最旧帧）模式里用，
  平时连碰都不碰，更不该和 payload 共享一行。
- stride 按大小分档：`sizeof(T) > 32` 才补齐到 64 B；小载荷保持 `sizeof(T)` 紧凑步长。一行 64 B
  放得下两个以上小元素时，跨行本来就不是问题，而一律补齐会把它们放大最多 16 倍。

### 实测

| 配置 | 改前 | 改后 | 变化 |
| --- | --- | --- | --- |
| linear 6 / cap 8 | 3.24 M | 3.43 M | +5.8%（早前 5 轮均值 +9.3%） |
| diamond 2 / cap 64 | 5.75 M | 6.24 M | +8.4% |
| linear 6 / cap 64 | 3.15 M | 3.29 M | +4.3% |
| pool 4 | 3.70 M | 3.84 M | +3.6% |

队列越浅收益越大：cap 8 时每次交接的排队余量小，跨行的代价更显性。

### 代价

- 每槽 72 → 80 B（`Message` 档，+11%）。`int` 这类小载荷反而从 24 B 降到 20 B，因为不再和元数据同行。
- 地址不再由类型系统保证：`ElementAt()` 的偏移算法、析构和 `clear()`/`restart()` 的 `[head, tail)`
  遍历必须始终一致，写错就是漏析构或二次析构。
- 试过但更差：payload 步长 128 B（−2.5%，多碰一行）、pop 时预取下一槽（−1.5%）。

---

## 案例二：注入路径上，每条消息两次加锁 + 一次哈希

### 问题

`Pipeline::Push()` 是外部喂帧的入口——解码器、收包线程、相机回调都走它。它每条消息要做：

1. **准入**：`pushMutex` 加锁 → `++pushesInProgress`；离开时 `PushGuard` 析构再加锁 → `--pushesInProgress`
   → 可能 `notify_all`。两次互斥量进出，唯一目的是让 `Stop()` 能等到「在飞 Push」结束，保证停机时
   不会和 `clear()` 撞上。
2. **解析**：`actorModuleMap.find(sourceName)`，字符串哈希 + 桶查找。
3. **取输出边列表**：之前甚至每条消息新建一个 `std::vector`（已单独提交修掉，见下一节）。

### 改法

**准入换成一个原子字**：bit0 表示「闸门关闭」，其余位表示「在飞调用数」，每次进入 +2。

- 进入：`fetch_add(2, acq_rel)`；若读到的旧值 bit0 已置位，说明已经关闸，`fetch_sub(2)` 撤销并按
  `running` 返回 `kClosed` / `kNotRunning`。
- 离开：统一走一个函数做 `fetch_sub(2, acq_rel)`；**只有旧值带 bit0（已关闸）且计数归零**时才锁一下
  互斥量并 `notify_all()`——开闸态不可能有人在等，所以常规路径一次锁都不碰。
- 关闭/开启只用 `fetch_or(1)` / `fetch_and(~1)`，**永远不 `store`**：`store` 会吞掉并发离开者的
  `fetch_sub`，计数下溢后闸门永久关闭。

**解析用一条不可变记录**：`Start()` 里为每个 passive source 建一条 `{名字副本, actor}`，
热路径 `acquire` 读一个 `atomic<const InjectTarget*>` 并做一次字符串比较；命中就直接用，未命中才走
原来的完整查找（三个错误码和判定顺序一个不省），成功后 `release` 发布。缓存只在闸门关闭期重建，
所以「读到陈旧指针」最多是一次 miss，不会是悬垂。

### 实测

| 档位 | 改前 | 改后 | 变化 |
| --- | --- | --- | --- |
| `block` | 3.30 M，1.76 µs/msg | **3.94 M，1.47 µs** | **+19.5%** |
| `try` | 3.53 M，1.69 µs | **4.32 M，1.38 µs** | **+22.1%** |

单开一项时：只换闸门 `try` +7.2%，只加名字缓存 +6.3%。剩下那一截来自实现返工，见下一节——这也是
我认为这篇最值得看的部分。

---

## 案例三：边列表不该每条消息重建（已单独提交）

`Push` 会问「这个 passive source 有哪些输出边」，而 `GetOutputQueues()` 是**按值返回 `std::vector`**。
于是每条注入的消息，在调用方线程上多做一次堆分配 + 拷贝，然后立刻扔掉。

改法朴素到没有技术含量：装配期（`AddSubscriber`）就把这份列表填进成员，两处调用改成取 const 引用；
列表只在装配阶段追加，启动后不再变更，引用一直有效。

| 档位 | 改前 | 改后 | 变化 |
| --- | --- | --- | --- |
| `block` | 2.53–2.64 M | **3.37–3.49 M** | **+33%**（p50 55 → 17 µs） |
| `try` | 2.95–3.02 M | **3.50–3.61 M** | **+19%** |

一个 per-message 的 `new` 值这么多，是因为它正好落在「调用方线程 → 队列」的关键路径上。

---

## 两个只有评审才发现的坑

这两处都是「正确性地雷」，也都被独立评审抓到了，值得单独写。

### 坑一：撤销路径忘了通知，`Stop()` 可能挂死

准入有个分支是「已经进入，但发现闸门已关」，它要 `fetch_sub` 撤销。第一版只让**正常离开**路径在
计数归零时通知 `Stop()`，撤销路径直接 return。可达交错：

1. A 被准入（计数位 = 2）；
2. `Stop()` 关闸（bit0 置位）；
3. B `fetch_add(2)`，读到 bit0 已置位（它稍后要撤销）；
4. A 正常完成 `fetch_sub(2)`，旧值是 5，不是末位 → 不通知；
5. B 撤销 `fetch_sub(2)`，此刻计数归零，但没有通知。

结果：计数已经 0，而已经在条件变量上等待的 `Stop()` 没有任何唤醒源。

修法是把两条路径收敛到同一个 `ReleasePushSlot()`。对照实验比论证有说服力：把撤销分支临时改回裸
`fetch_sub`，4 个线程 `TryPush` 风暴中调 `Stop()` 的回归脚本，10 秒看门狗直接挂死；修好之后 300 轮
最坏 `Stop()` 16 ms。

### 坑二：修完丢唤醒，收益被腰斩

第一版修完是这样：只要「本调用使计数归零」就 `notify_all()`。但注入路径是单生产者循环，在飞计数
每条消息都走 2 → 0，于是**每条消息都要锁一次 + 通知一次**——正好把刚省掉的那把锁又加了回来，
只是换成在离开时付。

评审指出后用「旧值 bit0 是否置位」做条件：开闸态不可能有人在 `WaitForPushes()` 里等，关闸后的在飞者
旧值必然带 bit0、会自己通知，所以不存在「最后一个没通知、等待者却已在等」的窗口。

效果：

| 档位 | 修前（每条消息都通知） | 修后（仅关闸态通知） |
| --- | --- | --- |
| `block` | +10% 左右 | **+19.5%** |
| `try` | +10% 左右 | **+22.1%** |

教训：把「正确性修复」写完之后，**要再量一次**。那次修复本身是对的，但它顺手把性能收益吃掉了一半，
而单看测试全绿是发现不了的。

---

## 一起被否掉的（都有数字）

同一批里还试了这些，全部否掉：

| 想法 | 结果 |
| --- | --- |
| 开 IPO / LTO | Windows 3.43M → 3.35M，WSL 4.38M → 4.28M，两平台都更差 |
| 每消息 `processTotal` 改本地累加、按批 flush | −2.2%，且运行中快照不再精确 |
| 去掉拉取后的重复停机检查 | −1.1% |
| payload 步长 128 B / pop 侧预取 | −2.5% / −1.5% |
| 空转自旋预算 20 µs → 2 µs | 过载档 35.7k → 65.9k，但健康档 −7%，不划算 |

最后一条顺带量出一个**测量陷阱**：`--cpus 8` 在这台机器上是 4 个 P 核，12 个模块就是 3 倍过订阅，
吞吐会从 3.17M 直接塌到 35.7k——那不是框架开销，是「每条边都 park→wake 一次」的调度代价。
深度阶梯一旦越过物理核数，读数就不该再当框架性能看。

---

## 怎么复现

```powershell
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release --target pipeline_benchmark --parallel 16

# 注入路径
.\build\benchmarks\Release\pipeline_benchmark.exe --topology inject --modules 6 `
    --capacity 64 --cpus 8 --push-mode block --duration 5 --repeat 3

# 默认路径
.\build\benchmarks\Release\pipeline_benchmark.exe --topology linear --modules 6 `
    --capacity 8 --cpus 8 --duration 5 --repeat 3
.\build\benchmarks\Release\pipeline_benchmark.exe --topology diamond --branches 2 `
    --capacity 64 --cpus 8 --duration 5 --repeat 3
```

对比时要**交替**跑基线与改后二进制；同配置单次波动能到 16%，只跑一次会得出反向结论。

验证面：MSVC 与 g++-11 各 278/278 通过；Push / Stop / 生命周期 / 队列四个 suite `--gtest_repeat=20`
共 1460 次全绿；ThreadSanitizer 在改动前后各跑一遍，未新增数据竞争（17 条 mutex 提示是改动前就存在的
同址警告）。

---

## 小结

- 一处布局问题（`new` 只给 16 B 对齐 + 72 B 步长）就能让每跳多搬一行，越浅的队列越明显。
- 一处「为了停机安全」的互斥量，在所有稳态路径上都被当成每条消息的固定成本付掉了；换成原子字 + 只在
  关闸时通知，能把它整个拿掉。
- 并发改动真正难的不是写对，而是**改完之后再量一次**：一个正确的 bug fix 可能顺手吃掉一半收益。
- 被否掉的方案列表比采纳的更重要——它说明下次不必再试。
