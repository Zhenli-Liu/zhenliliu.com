function initializeProjectGallery(paging) {
  const gallery = document.getElementById(paging.dataset.galleryFor)
  if (!gallery || !gallery.children.length) return

  const controls = document.createElement('div')
  controls.className = 'featured-controls'
  controls.setAttribute('role', 'group')
  const arrows = document.createElement('div')
  arrows.className = 'featured-arrows'

  function makeButton(action) {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-controls', gallery.id)
    button.addEventListener('click', action)
    return button
  }

  let current = 0
  const previous = makeButton(() => goTo(current - 1))
  const next = makeButton(() => goTo(current + 1))
  for (const button of [previous, next]) {
    button.innerHTML = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>'
    arrows.append(button)
  }

  const projects = Array.from(gallery.children)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const buttons = projects.map((_, index) => makeButton(() => goTo(index)))
  controls.append(...buttons)
  paging.replaceChildren(controls, arrows)

  // Several cards can share the final scroll position on wide screens.
  // Collapse those stops before choosing the current dot, including subpixel rounding.
  let stops = []
  function measure() {
    const end = Math.max(0, gallery.scrollWidth - gallery.clientWidth)
    const start = projects[0].offsetLeft
    stops = []
    projects.forEach((project, index) => {
      const offset = project.offsetLeft - start
      const position = index === projects.length - 1 || offset >= end - 1 ? end : offset
      if (position !== stops[stops.length - 1]) stops.push(position)
    })
    buttons.forEach((button, index) => { button.hidden = index >= stops.length })
    updateCurrent()
  }

  function goTo(index) {
    if (index < 0 || index >= stops.length) return
    gallery.scrollTo({
      left: stops[index],
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    })
  }

  function updateCurrent() {
    const left = gallery.scrollLeft
    current = stops.reduce((best, stop, index) =>
      Math.abs(left - stop) < Math.abs(left - stops[best]) ? index : best, 0)
    previous.disabled = current === 0
    next.disabled = current === stops.length - 1
    buttons.forEach((button, index) => {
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

  gallery.addEventListener('scroll', updateCurrent, { passive: true })
  const observer = new ResizeObserver(measure)
  observer.observe(gallery)
  observer.observe(projects[0])
  new MutationObserver(labelControls).observe(document.documentElement, { attributeFilter: ['lang'] })
  labelControls()
  measure()
}

document.querySelectorAll('[data-gallery-for]').forEach(initializeProjectGallery)

function animateArchiveAura(aura) {
  if (!aura.animate || !window.IntersectionObserver) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const turn = 2 * Math.PI
  const phase = Math.random() * turn
  const offset = Math.random() * turn
  const duration = 35000 + Math.random() * 12000
  // Sample a continuous loop with a different route on each visit.
  // The wide halo trails the core, while the printed sheet stays still.
  const lights = Array.from(aura.children, layer => {
    const halo = layer.classList.contains('archive-halo')
    const path = Array.from({length: 121}, (_, i) => {
      const t = turn * i / 120 + phase - (halo ? .055 : 0)
      const x = 34 * Math.sin(2 * t) + 9 * Math.sin(5 * t + offset)
      const y = 8 * Math.cos(3 * t + offset) + 4 * Math.sin(7 * t)
      const scale = (halo ? 1.44 : 1.25) + .15 * Math.cos(4 * t + offset)
      return {transform: `translate(${x}%, ${y}%) scale(${scale})`}
    })
    const animation = layer.animate(path, {duration, iterations: Infinity})
    animation.pause()
    return animation
  })
  let visible = false
  function sync() {
    for (const light of lights) {
      if (reduced.matches) light.cancel()
      else if (visible && !document.hidden) light.play()
      else light.pause()
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(aura.closest('.project-card'))
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  sync()
}
document.querySelectorAll('.archive-aura').forEach(animateArchiveAura)

// The design system embeds one live gallery at a chosen viewport width.
const sampleProject = new URLSearchParams(location.search).get('card-sample')
if (window.parent !== window && ['segway', 'tate', 'bosch'].includes(sampleProject)) {
  const sampleCard = Array.from(document.querySelectorAll('.project-card')).find(card =>
    new URL(card.href).pathname.endsWith('/' + sampleProject + '.html'))
  const sampleGallery = sampleCard.closest('.project-grid')
  document.body.setAttribute('data-card-sample', '')
  if (new URLSearchParams(location.search).get('anatomy') === '1') sampleCard.setAttribute('data-card-anatomy', '')
  sampleCard.closest('.work-group').setAttribute('data-sample-gallery', '')
  for (const link of sampleGallery.querySelectorAll('.project-card')) link.target = '_top'
  function positionSample() {
    const offset = sampleCard.getBoundingClientRect().left - sampleGallery.getBoundingClientRect().left
    sampleGallery.scrollTo({left: sampleGallery.scrollLeft + offset, behavior: 'instant'})
  }
  positionSample()
  window.addEventListener('load', positionSample, { once: true })
}
