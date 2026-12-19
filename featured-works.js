function initializeProjectGallery(gallery) {
  const section = gallery.closest('section')
  const controls = section.querySelector('.featured-controls')
  const arrows = section.querySelector('.featured-arrows')
  if (!gallery || !controls || !arrows) return

  const [previous, next] = arrows.querySelectorAll('button')
  let current = 0

  const projects = Array.from(gallery.children)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const buttons = projects.map((project, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-controls', gallery.id)
    button.addEventListener('click', () => goTo(index))
    return button
  })
  controls.replaceChildren(...buttons)

  function snapPosition(index) {
    if (index === projects.length - 1) return gallery.scrollWidth - gallery.clientWidth
    return Math.min(gallery.scrollWidth - gallery.clientWidth, projects[index].offsetLeft - projects[0].offsetLeft)
  }

  function goTo(index) {
    if (index < 0 || index >= projects.length) return
    gallery.scrollTo({
      left: snapPosition(index),
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    })
  }

  function updateCurrent() {
    current = 0
    let nearest = Infinity
    projects.forEach((project, index) => {
      const distance = Math.abs(gallery.scrollLeft - snapPosition(index))
      if (distance < nearest) {
        nearest = distance
        current = index
      }
    })
    previous.disabled = current === 0
    next.disabled = snapPosition(current) >= snapPosition(projects.length - 1) - 1
    buttons.forEach((button, index) => {
      button.hidden = index > 0 && Math.abs(snapPosition(index) - snapPosition(index - 1)) < 1
      if (index === current) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    })
  }

  function labelControls() {
    const chinese = document.documentElement.lang.startsWith('zh')
    previous.setAttribute('aria-label', chinese ? '上一个项目' : 'Previous project')
    next.setAttribute('aria-label', chinese ? '下一个项目' : 'Next project')
    controls.setAttribute('aria-label', chinese ? '选择项目' : 'Choose a project')
    projects.forEach((project, index) => {
      const title = project.querySelector('h3')
      buttons[index].setAttribute('aria-label', (chinese ? title.dataset.zh : title.dataset.en) || title.textContent)
    })
  }

  previous.addEventListener('click', () => goTo(current - 1))
  next.addEventListener('click', () => goTo(current + 1))
  gallery.addEventListener('scroll', updateCurrent, { passive: true })
  new ResizeObserver(updateCurrent).observe(gallery)
  new MutationObserver(labelControls).observe(document.documentElement, { attributeFilter: ['lang'] })
  labelControls()
  updateCurrent()
  controls.hidden = false
  arrows.hidden = false
}

document.querySelectorAll('#featured-gallery, #additional-gallery').forEach(initializeProjectGallery)
