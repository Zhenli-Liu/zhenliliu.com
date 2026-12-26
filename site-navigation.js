window.syncPortfolioLinks = function syncPortfolioLinks(language) {
  const root = new URL('./', document.baseURI)
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href')
    if (!href || href.startsWith('#')) continue

    const destination = new URL(href, document.baseURI)
    if (destination.protocol !== root.protocol || destination.host !== root.host) continue
    const filename = destination.pathname.slice(root.pathname.length)
    if (!destination.pathname.startsWith(root.pathname) || !/^[\w-]+\.html$/.test(filename)) continue

    destination.searchParams.set('lang', language)
    link.href = destination.href
  }
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) return

  const link = event.target.closest('.home-header :is(.brand,.nav-work)')
  if (!link) return

  if (!document.querySelector('.home-header .nav-work[aria-current="page"]')) return

  event.preventDefault()
  const current = new URL(location.href)
  current.hash = ''
  history.replaceState(history.state, '', current)
  window.scrollTo({ top: 0, behavior: 'instant' })
})

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('header.home-header')
  if (header) {
    const nav = header.querySelector('.site-nav')
    const button = header.querySelector('.menu-button')
    const tools = header.querySelector('.header-right')
    const brand = header.querySelector('.brand')
    const search = header.querySelector('#open-search')
    const isOpen = () => button.getAttribute('aria-expanded') === 'true'
    function showMenu(open) {
      const zh = document.documentElement.lang.startsWith('zh')
      nav.classList.toggle('open', open)
      tools.classList.toggle('menu-open', open)
      button.setAttribute('aria-expanded', String(open))
      button.setAttribute('aria-label', zh
        ? (open ? '关闭导航' : '打开导航')
        : (open ? 'Close navigation' : 'Open navigation'))
    }
    function translateHeader() {
      const zh = document.documentElement.lang.startsWith('zh')
      brand.setAttribute('aria-label', zh ? 'Zhenli Liu · 首页' : 'Zhenli Liu · Home')
      nav.setAttribute('aria-label', zh ? '主导航' : 'Main navigation')
      search.setAttribute('aria-label', zh ? '搜索全站' : 'Search portfolio')
      showMenu(false)
    }
    translateHeader()
    new MutationObserver(translateHeader).observe(document.documentElement, { attributeFilter: ['lang'] })
    button.addEventListener('click', () => showMenu(!isOpen()))
    document.addEventListener('click', event => {
      if (isOpen() && !button.contains(event.target)) showMenu(false)
    })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) {
        showMenu(false)
        button.focus()
      }
    })
    matchMedia('(max-width: 640px)').addEventListener('change', () => showMenu(false))
  }

  if (!document.body.hasAttribute('data-case') && !document.querySelector('.docs-sidebar')) return

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'back-to-top'
  button.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21V3M4 11l8-8 8 8"/></svg>'
  document.body.append(button)

  function label() {
    button.setAttribute('aria-label', document.documentElement.lang.startsWith('zh') ? '返回顶部' : 'Back to top')
  }
  label()
  new MutationObserver(label).observe(document.documentElement, { attributeFilter: ['lang'] })

  function update() {
    const viewport = window.visualViewport
    button.hidden = (viewport?.pageTop ?? window.scrollY) < (viewport?.height ?? window.innerHeight)
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  window.visualViewport?.addEventListener('resize', update)
  window.visualViewport?.addEventListener('scroll', update)
  window.addEventListener('pageshow', update)
  update()
  button.addEventListener('click', () => {
    document.querySelector('.home-header .brand')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  })
})
