(() => {
  const root = document.documentElement
  const systemTheme = matchMedia('(prefers-color-scheme: dark)')
  const storageKey = 'portfolio-home-theme'
  let preference
  try { preference = localStorage.getItem(storageKey) } catch {}

  function applyTheme() {
    const theme = preference === 'dark' || preference === 'light'
      ? preference
      : systemTheme.matches ? 'dark' : 'light'
    root.dataset.homeTheme = theme
  }

  applyTheme()
  systemTheme.addEventListener('change', applyTheme)

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.home-theme-toggle')
    function updateButton() {
      const dark = root.dataset.homeTheme === 'dark'
      const label = root.lang.startsWith('zh') ? '深色模式' : 'Dark mode'
      button.setAttribute('aria-label', label)
      button.setAttribute('aria-pressed', String(dark))
      button.title = label
    }

    button.hidden = false
    updateButton()
    button.addEventListener('click', () => {
      preference = root.dataset.homeTheme === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(storageKey, preference) } catch {}
      applyTheme()
      updateButton()
    })
    systemTheme.addEventListener('change', updateButton)
    new MutationObserver(updateButton).observe(root, { attributeFilter: ['lang'] })
  }, { once: true })
})()
