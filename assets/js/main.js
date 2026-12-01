(() => {
  const themeButton = document.querySelector('.theme-toggle');
  if (themeButton) {
    themeButton.addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme !== 'dark';
      if (dark) document.documentElement.dataset.theme = 'dark';
      else delete document.documentElement.dataset.theme;
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (_) {}
    });
  }

  const quotes = [
    ['不必急着证明自己，先把眼前的事做好。', "You don't have to prove yourself today. Just do the work in front of you."],
    ['情绪值得被听见，但不必替你做决定。', 'Listen to your emotions, but let reason make the decisions.'],
    ['把注意力放回能控制的事情上。', 'Put your attention back on what you can control.'],
    ['慢一点没关系，方向比速度重要。', 'Going slowly is fine. Direction matters more than speed.'],
    ['不确定时，先收集事实，再形成判断。', 'When in doubt, gather facts before forming a judgment.'],
    ['休息不是放弃，是维持长期行动的能力。', 'Rest is not quitting. It is how you keep going.'],
    ['别用一次失误，定义整个自己。', 'Do not define yourself by a single mistake.'],
    ['能拆解的问题，就不必把它想成一座山。', 'Break a big problem into steps you can actually take.'],
    ['接受现实不是认输，而是从真实起点出发。', 'Accepting reality is not surrender; it is choosing a real starting point.'],
    ['今天做一点，胜过一直等一个完美时机。', 'A small step today beats waiting for the perfect moment.'],
    ['观点可以坚定，结论仍然可以更新。', 'Hold your views firmly, but keep your conclusions revisable.'],
    ['不要把忙碌误认为进展。', 'Do not confuse being busy with making progress.']
  ];
  const quote = document.getElementById('daily-quote');
  const translation = document.getElementById('daily-translation');
  const quoteDate = document.getElementById('quote-date');
  const nextQuote = document.getElementById('next-quote');
  if (quote && translation && quoteDate && nextQuote) {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now - start) / 86400000);
    let current = day % quotes.length;
    const render = () => {
      quote.textContent = quotes[current][0];
      translation.textContent = quotes[current][1];
      quoteDate.textContent = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    };
    nextQuote.addEventListener('click', () => { current = (current + 1) % quotes.length; render(); });
    render();
  }


  const petButton = document.getElementById('pet-button');
  const petImage = document.getElementById('companion-image');
  const petMessage = document.getElementById('pet-message');
  if (petButton && petImage) {
    const poses = (petButton.dataset.poses || '').split('|').filter(Boolean);
    const messages = [
      '勇士待命中。恶龙今天也别想偷懒。',
      '剑已出鞘！今天也要有点进展。',
      '举盾防御，先稳住，再出招。',
      '恶龙已被击败！今天的任务完成一半。'
    ];
    let pose = 0;
    const showPose = (next) => {
      if (!poses.length) return;
      pose = (next + poses.length) % poses.length;
      petImage.src = poses[pose];
      petImage.alt = ['待命中的像素勇士', '举剑的像素勇士', '举盾防御的像素勇士', '胜利庆祝的像素勇士'][pose] || '像素屠龙勇士';
      if (petMessage) petMessage.textContent = messages[pose] || messages[0];
      petButton.classList.remove('is-bouncing');
      void petButton.offsetWidth;
      petButton.classList.add('is-bouncing');
    };
    petButton.addEventListener('click', () => showPose(pose + 1));
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.setInterval(() => showPose(pose + 1), 8000);
    }
  }


  // Add a compact language header and copy action to published code blocks.
  document.querySelectorAll('.article-content .highlight').forEach((block) => {
    if (block.querySelector('.code-toolbar')) return;
    const pre = block.querySelector('pre');
    if (!pre) return;
    const wrapper = block.closest('.highlighter-rouge') || block;
    const languageClass = Array.from(wrapper.classList).concat(Array.from(block.classList))
      .find((name) => name.startsWith('language-'));
    const language = languageClass
      ? languageClass.replace('language-', '').toUpperCase()
      : 'CODE';
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const label = document.createElement('span');
    label.className = 'code-language';
    label.textContent = language;
    const copy = document.createElement('button');
    copy.className = 'code-copy';
    copy.type = 'button';
    copy.textContent = '复制代码';
    copy.addEventListener('click', async () => {
      const code = pre.innerText;
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = '已复制';
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = '请手动复制';
      }
      window.setTimeout(() => { copy.textContent = '复制代码'; }, 1600);
    });
    toolbar.append(label, copy);
    wrapper.insertBefore(toolbar, block);
  });

})();