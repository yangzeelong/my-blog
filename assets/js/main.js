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
  const petMessage = document.getElementById('pet-message');
  if (petButton && petMessage) {
    const messages = ['喵。先喝口水，再继续。', '今天已经做得不错啦。', '卡住了？起来走两分钟吧。', '不用一次解决所有问题。', '专注一小会儿，也很棒。', '我负责可爱，你负责慢慢来。'];
    let count = 0;
    petButton.addEventListener('click', () => {
      petMessage.textContent = messages[count % messages.length];
      count += 1;
      petButton.classList.remove('pet-patted');
      void petButton.offsetWidth;
      petButton.classList.add('pet-patted');
    });
  }
})();