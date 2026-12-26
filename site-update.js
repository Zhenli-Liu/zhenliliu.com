(() => {
  const $ = selector => document.querySelector(selector);
  const trigger = $('.language-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preferred = new URLSearchParams(location.search).get('lang');

  function setLanguage(value) {
    const lang = value === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach(node => { node.textContent = node.dataset[lang]; });
    trigger.textContent = lang === 'zh' ? 'EN' : '中';
    trigger.lang = lang === 'zh' ? 'en' : 'zh';
    trigger.title = lang === 'zh' ? 'Switch to English' : '切换到中文';
    trigger.setAttribute('aria-label', trigger.title);
    const current = new URL(location.href); current.searchParams.set('lang', lang);
    history.replaceState(null, '', current);
    syncPortfolioLinks(lang);
  }
  trigger.addEventListener('click', () => setLanguage(document.documentElement.lang === 'en' ? 'zh' : 'en'));
  setLanguage(preferred);

  // Type the name once; never erase or restart completed text.
  const typed = $('#typed-name');
  if (!typed) return;
  const name = 'Zhenli.';
  let timer, characters = 0;
  function finish() {
    clearTimeout(timer);
    characters = name.length;
    typed.textContent = name;
    const cursor = document.querySelector('.type-cursor');
    if (cursor) cursor.hidden = true;
  }
  function tick() {
    if (reduced.matches) { finish(); return; }
    if (document.hidden) { timer = setTimeout(tick, 500); return; }
    typed.textContent = name.slice(0, ++characters);
    if (characters >= name.length) { finish(); return; }
    timer = setTimeout(tick, 50);
  }
  reduced.addEventListener('change', () => { if (reduced.matches) finish(); });
  if (reduced.matches) finish();
  else { typed.textContent = ''; timer = setTimeout(tick, 1000); }
})();
