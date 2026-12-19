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

  const destination = new URL(link.href)
  const current = new URL(location.href)
  current.hash = ''
  if (destination.href !== current.href) return

  event.preventDefault()
  history.replaceState(history.state, '', destination.href)
  window.scrollTo({ top: 0, behavior: 'instant' })
})

document.addEventListener('DOMContentLoaded', () => {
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
