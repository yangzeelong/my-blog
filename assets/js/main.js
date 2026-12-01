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
    ["不必急着证明自己，先把眼前的事做好。", "You don't have to prove yourself today. Just do the work in front of you."],
    ["忙碌不等于进步，方向比速度更重要。", "Being busy is not the same as making progress. Direction matters more than speed."],
    ["允许事情慢一点，但别停止思考。", "Let things take time, but never stop thinking."],
    ["先完成，再完善。不要让完美主义挡住开始。", "Make it work first, then make it better. Don't let perfectionism stop you from starting."],
    ["把注意力放回能改变的事情上。", "Put your attention back on what you can change."],
    ["休息不是退步，持续消耗自己才是。", "Rest is not falling behind. Burning yourself out is."],
    ["少一点猜测，多一点验证。", "Assume less. Verify more."],
    ["真正重要的事，值得留出完整的时间。", "What matters deserves your undivided time."],
    ["不要因为走得慢，就怀疑自己走错了。", "A slower pace doesn't mean you're on the wrong path."],
    ["先把问题说清楚，答案往往就出现了一半。", "Define the problem clearly; half the answer often follows."],
    ["别把别人的进度，当成自己的时钟。", "Don't use someone else's timeline as your clock."],
    ["今天能做的一小步，也算数。", "One small step today still counts."]
  ];
  const quote = document.getElementById('daily-quote');
  const translation = document.getElementById('daily-translation');
  const dateLabel = document.getElementById('quote-date');
  const next = document.getElementById('next-quote');
  if (!quote || !translation || !next) return;

  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now - start) / 86400000);
  let index = day % quotes.length;
  const render = () => {
    quote.textContent = quotes[index][0];
    translation.textContent = quotes[index][1];
    if (dateLabel) dateLabel.textContent = now.getFullYear() + "年" + (now.getMonth()+1) + "月" + now.getDate() + "日";
  };
  next.addEventListener('click', () => { index = (index + 1) % quotes.length; render(); });
  render();
})();
