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
