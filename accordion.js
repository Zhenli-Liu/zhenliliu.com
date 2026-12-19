// Keep native <details> semantics and keyboard activation. Only enhance opted-in groups.
(() => {
  if (!Element.prototype.getAnimations || !('inert' in HTMLElement.prototype)) return
  const closing = new WeakMap()

  function prepare(item) {
    const content = item.querySelector(':scope > .detail')
    if (!content) return
    // A zero-minimum grid child can resize naturally on reflow or language change.
    const track = document.createElement('div')
    const clip = document.createElement('div')
    track.className = 'accordion-track'
    clip.className = 'accordion-clip'
    content.before(track)
    track.append(clip)
    clip.append(content)
    const lines = content.querySelectorAll(':scope > p, :scope > ul > li, :scope > a')
    lines.forEach((line, i) => {
      line.style.setProperty('--line-order', Math.min(i, 4))
    })
    if (item.open) track.getBoundingClientRect()
    return track
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-accordion] > details > summary')
    if (!trigger || event.defaultPrevented || event.target.closest('a, button, input')) return
    const item = trigger.parentElement
    const track = item.querySelector(':scope > .accordion-track') || prepare(item)
    if (!track) return
    event.preventDefault()

    if (!item.open) {
      track.inert = true
      item.open = true
      // Establish the collapsed starting style before expanding.
      track.getBoundingClientRect()
      track.inert = false
    } else if (track.inert) {
      // Let the running CSS transitions reverse from their current position.
      closing.delete(track)
      track.inert = false
    } else {
      if (track.contains(document.activeElement)) trigger.focus({preventScroll:true})
      track.inert = true
      const fold = track.getAnimations().find(a => a.transitionProperty === 'grid-template-rows')
      closing.set(track, fold)
      function finishClose() {
        if (!track.inert || closing.get(track) !== fold) return
        closing.delete(track)
        item.open = false
        track.inert = false
      }
      // Hiding a docs page or enabling reduced motion can cancel the transition.
      if (fold) fold.finished.then(finishClose, finishClose)
      else finishClose()
    }
  })
})()
