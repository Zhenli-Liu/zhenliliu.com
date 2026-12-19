(() => {
  const $ = selector => document.querySelector(selector);
  const trigger = $('.language-toggle, .language-trigger'), options = $('.language-options');
  const menu = $('.menu-button'), nav = $('.site-nav'), header = $('.header-right');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let preferred = new URLSearchParams(location.search).get('lang');
  if (!preferred) { try { preferred = localStorage.getItem('segway-language'); } catch {} }

  function closeLanguage() { if (!options) return; options.hidden = true; trigger.setAttribute('aria-expanded', 'false'); }
  function closeMenu() {
    nav.classList.remove('open'); header.classList.remove('menu-open');
    menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open navigation');
    closeLanguage();
  }
  function setLanguage(value) {
    const lang = value === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach(node => { node.textContent = node.dataset[lang]; });
    $('#open-search')?.setAttribute('aria-label', lang === 'zh' ? '搜索设计系统' : 'Search Design System');
    if (options) {
      $('#current-language').textContent = lang === 'zh' ? '中' : 'EN';
    } else {
      trigger.textContent = lang === 'zh' ? 'EN' : '中';
      trigger.lang = lang === 'zh' ? 'en' : 'zh';
      trigger.title = lang === 'zh' ? 'Switch to English' : '切换到中文';
      trigger.setAttribute('aria-label', trigger.title);
    }
    options?.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLang === lang)));
    try { localStorage.setItem('segway-language', lang); } catch {}
    const current = new URL(location.href); current.searchParams.set('lang', lang);
    history.replaceState(null, '', current);
    // Carry the choice across local pages, including when storage is unavailable.
    document.querySelectorAll('a[href]').forEach(link => {
      const url = new URL(link.getAttribute('href'), location.href);
      if (url.origin === location.origin && !link.getAttribute('href').startsWith('#')) {
        url.searchParams.set('lang', lang); link.href = url.pathname + url.search + url.hash;
      }
    });
    closeLanguage();
  }
  trigger.addEventListener('click', () => {
    if (!options) {
      closeMenu();
      setLanguage(document.documentElement.lang === 'en' ? 'zh' : 'en');
      return;
    }
    const open = options.hidden; options.hidden = !open; trigger.setAttribute('aria-expanded', String(open));
  });
  options?.querySelectorAll('button').forEach(button => button.addEventListener('click', () => { setLanguage(button.dataset.setLang); trigger.focus(); }));
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    closeLanguage();
  });
  nav.addEventListener('click', closeMenu);
  document.addEventListener('click', event => {
    if (!event.target.closest('.language')) closeLanguage();
    if (!event.target.closest('.header-right')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (options && !options.hidden) { closeLanguage(); trigger.focus(); }
    else if (nav.classList.contains('open')) { closeMenu(); menu.focus(); }
  });
  matchMedia($('.home-page') ? '(max-width:640px)' : '(max-width:540px)').addEventListener('change', closeMenu);
  const currentPage = location.pathname.split('/').pop();
  nav.querySelectorAll('a').forEach(link => {
    if (link.getAttribute('href') === currentPage) link.setAttribute('aria-current', 'page');
  });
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
