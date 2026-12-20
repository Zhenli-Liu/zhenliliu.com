(() => {
  const reader = document.querySelector('#ae-reader')
  const book = reader.querySelector('.ae-book')
  const pages = book.querySelector('.ae-pages')
  const tools = book.querySelector('.ae-tools')
  const covers = book.querySelectorAll('[data-cover]')
  const output = tools.querySelector('output')
  const ruler = tools.querySelector('.film-ruler')
  const seek = ruler.querySelector('input')
  const dialog = reader.querySelector('dialog')
  const detail = dialog.querySelector('.ae-detail')
  const control = action => reader.querySelector('[data-action="' + action + '"]')
  const narrow = matchMedia('(max-width: 699px)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const text = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en

  // Six unnumbered leaves precede the 134 printed pages. Preserve the PDF's
  // spread boundaries, including the four single sheets at either end.
  const leaves = ['front', 'foreword', 'intro-1', 'intro-2', 'contents-1', 'contents-2',
    ...Array.from({length: 134}, (_, i) => 'p' + String(i + 1).padStart(3, '0')), 'credits', 'back']
  const last = leaves.length - 1
  const printed = page => page + 5
  const single = i => narrow.matches || i < 2 || i >= last - 1
  const startOf = i => single(i) ? i : i - i % 2
  // A stop is one visible spread (or one leaf on narrow screens).
  const readingStops = () => leaves.map((_, i) => i).filter(i => startOf(i) === i)
  let stops = readingStops()
  let seekTimer
  const unnumbered = {
    front: ['Cover', '封面'], foreword: ['Foreword', '刊名释义'],
    intro: ['Introduction', '导言'], contents: ['Contents', '目录'],
    credits: ['Credits', '版权页'], back: ['Back cover', '封底']
  }
  let edition = 'black'
  let current = 4
  let request = 0
  const isPrinted = i => i >= printed(1) && i <= printed(134)
  const label = i => isPrinted(i) ? text('Page ' + (i - 5), '第 ' + (i - 5) + ' 页')
    : text(...unnumbered[leaves[i].split('-')[0]])

  function progress(i) {
    const number = isPrinted(i)
      ? (i - 5) + (single(i) ? '' : '–' + (i - 4)) + ' / 134'
      : label(i) + (narrow.matches && i >= 2 && i <= 5 ? ' ' + (1 + i % 2) + '/2' : '')
    output.textContent = number
    control('progress').setAttribute('aria-label', text('Reading progress', '阅读进度') + ' · ' + number)
    seek.max = stops.length - 1
    seek.value = stops.indexOf(i)
    seek.setAttribute('aria-valuetext', number)
    ruler.style.setProperty('--played', 100 * seek.valueAsNumber / seek.max + '%')
  }

  function leaf(i) {
    const name = (i === 0 || i === last ? edition + '-' : '') + leaves[i]
    const img = new Image()
    img.className = 'ae-leaf'
    img.alt = 'Æffect · ' + label(i)
    img.draggable = false
    img.src = 'assets/aeffect/' + name + '.webp'
    return img
  }

  // Each entry is [printed page, top %, bottom %] on one contents leaf.
  const contents = [
    [[1, 13, 20], [3, 20, 29], [11, 29, 38], [15, 38, 45], [21, 45, 52],
      [29, 52, 60], [35, 60, 67], [41, 67, 75], [47, 75, 82]],
    [[55, 20, 28], [61, 28, 35], [69, 35, 43], [75, 43, 52],
      [85, 52, 59], [91, 59, 65], [97, 65, 71], [105, 71, 81],
      [112, 81, 88], [133, 88, 94]]
  ]
  function linkContents(size) {
    for (let side = 0; side < size; side++) {
      const rows = contents[current + side - 4]
      if (!rows) continue
      for (const [page, top, bottom] of rows) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'ae-article'
        button.dataset.page = page
        button.setAttribute('aria-label', text('Turn to page ' + page, '翻到第 ' + page + ' 页'))
        Object.assign(button.style, {
          top: top + '%', height: (bottom - top) + '%',
          left: (100 * side + 7) / size + '%', width: 86 / size + '%'
        })
        button.onclick = e => {
          if (dragged && e.detail) return
          book.focus({preventScroll: true})
          show(printed(page), true)
        }
        pages.append(button)
      }
    }
  }

  function turn(old, incoming, direction) {
    if (reduced.matches || !direction) return
    if (old.length !== 2 || incoming.length !== 2) {
      for (const img of incoming) img.animate([{opacity: .4}, {opacity: 1}], {duration: 180})
      return
    }
    const [receiving, turning] = direction > 0 ? [0, 1] : [1, 0]
    const underside = incoming[receiving]
    old.forEach((img, i) => {
      img.setAttribute('aria-hidden', 'true')
      Object.assign(img.style, {position: 'absolute', top: '0', left: i * 50 + '%',
        transformOrigin: i ? 'left center' : 'right center'})
      pages.append(img)
    })
    const edge = sign => ({transform: 'rotateY(' + 90 * sign + 'deg)', filter: 'brightness(.78)'})
    const flat = {transform: 'rotateY(0deg)', filter: 'brightness(1)'}
    const first = old[turning].animate([flat, edge(-direction)], {duration: 190, easing: 'ease-in', fill: 'forwards'})
    const second = underside.animate([edge(direction), flat], {duration: 240, delay: 190, easing: 'ease-out', fill: 'backwards'})
    underside.style.zIndex = '1'
    first.onfinish = () => old.forEach(img => img.remove())
    second.onfinish = () => { underside.style.zIndex = '' }
  }

  function enlarge() {
    detail.replaceChildren(...visible().map(img => img.cloneNode()))
    detail.scrollTo(0, 0)
  }
  const visible = () => [...pages.querySelectorAll('img:not([aria-hidden])')]

  async function show(i, animate = false) {
    clearTimeout(seekTimer)
    const id = ++request
    const target = startOf(Math.max(0, Math.min(last, i)))
    progress(target)
    const next = single(target) ? [leaf(target)] : [leaf(target), leaf(target + 1)]
    pages.setAttribute('aria-busy', 'true')
    try {
      await Promise.all(next.map(img => img.decode()))
    } catch {
      if (id === request) {
        pages.removeAttribute('aria-busy')
        progress(current)
        output.textContent = text('Retry', '请重试')
      }
      return
    }
    if (id !== request) return
    const direction = Math.sign(target - current)
    current = target
    const old = visible()
    pages.replaceChildren(...next)
    pages.classList.toggle('ae-single', next.length === 1)
    pages.removeAttribute('aria-busy')
    linkContents(next.length)
    control('prev').disabled = current === 0
    control('next').disabled = current === last
    for (const button of covers) button.setAttribute('aria-pressed', button.dataset.cover === edition)
    if (dialog.open) enlarge()
    else if (animate) turn(old, next, direction)
  }

  const move = direction => show(current + (direction > 0 && !single(current) ? 2 : direction), true)
  function refresh() {
    if (request) show(current)
    else progress(current)
  }
  function translate() {
    seek.setAttribute('aria-label', text('Reading progress', '阅读进度'))
    control('progress').title = text('Show or hide the page ruler', '展开或收起翻页刻度条')
    for (const [key, name] of Object.entries({
      prev: text('Previous page', '上一页'), next: text('Next page', '下一页'),
      zoom: text('Enlarge pages', '放大阅读'), close: text('Close', '关闭')
    })) {
      control(key).title = name
      control(key).setAttribute('aria-label', name)
    }
    dialog.setAttribute('aria-label', text('Enlarged pages', '放大阅读'))
    refresh()
  }
  for (const button of covers) button.onclick = () => {
    edition = button.dataset.cover
    show(current === last ? last : 0, true)
  }
  control('prev').onclick = () => move(-1)
  control('next').onclick = () => move(1)
  control('progress').onclick = () => {
    ruler.hidden = !ruler.hidden
    control('progress').setAttribute('aria-expanded', String(!ruler.hidden))
  }
  // Update the page number immediately, but skip downloading pages passed at speed.
  seek.oninput = () => {
    ++request
    clearTimeout(seekTimer)
    const target = stops[seek.valueAsNumber]
    progress(target)
    seekTimer = setTimeout(() => show(target), 90)
  }
  seek.onchange = () => {
    const target = stops[seek.valueAsNumber]
    if (target !== current || pages.hasAttribute('aria-busy')) show(target)
    else clearTimeout(seekTimer)
  }
  control('zoom').onclick = () => {
    dialog.append(tools)
    dialog.showModal()
    enlarge()
  }
  control('close').onclick = () => dialog.close()
  dialog.onclose = () => {
    book.append(tools)
    detail.replaceChildren()
    control('zoom').focus({preventScroll: true})
  }
  reader.addEventListener('keydown', e => {
    if (e.target === seek || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    move(e.key === 'ArrowRight' ? 1 : -1)
  })
  let start, dragged = false
  pages.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    dragged = false
    start = {x: e.clientX, y: e.clientY}
    e.target.setPointerCapture(e.pointerId)
  })
  pages.addEventListener('pointercancel', () => { start = null; dragged = true })
  pages.addEventListener('pointerup', e => {
    if (!start || !e.isPrimary) return
    const dx = e.clientX - start.x, dy = e.clientY - start.y
    start = null
    dragged = Math.hypot(dx, dy) > 10
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.3)) {
      move(-Math.sign(dx))
    }
  })
  pages.addEventListener('click', e => {
    // Article buttons handle their own clicks, and a swipe already turned the page.
    if (dragged || !e.target.matches('.ae-leaf')) return
    const {left, width} = pages.getBoundingClientRect()
    const direction = e.clientX < left + width / 2 ? -1 : 1
    if (control(direction < 0 ? 'prev' : 'next').disabled) return
    book.focus({preventScroll: true})
    move(direction)
  })
  const jump = document.querySelector('[data-read-page]')
  jump.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    show(printed(Number(jump.dataset.readPage)))
    book.focus({preventScroll: true})
  })
  new MutationObserver(translate).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']})
  // Keep the fixed mobile shortcut clear of the ends of the ruler.
  new IntersectionObserver(([entry]) => {
    reader.classList.toggle('ae-tools-visible', entry.isIntersecting)
  }).observe(tools)
  narrow.addEventListener('change', () => {
    stops = readingStops()
    refresh()
  })
  translate()
  tools.hidden = false
  book.querySelector('.ae-editions').hidden = false

  // Keep the controls and page space stable. A direct article jump may already
  // have started a different spread before the book approaches the viewport.
  const nearby = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    nearby.disconnect()
    if (!request) show(current)
  }, {rootMargin: '200px 0px'})
  nearby.observe(pages)
})()
