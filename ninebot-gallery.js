function createBoardGallery(englishPage) {
  const text = (zh,en) => englishPage ? en : zh
  const count = (index,total) => [index+1,total].map(n => String(n).padStart(2,'0')).join(' / ')
  const icon = path => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
  const arrow = icon('M4 12h15m-6-6 6 6-6 6')
  const expand = icon('M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5')
  const viewer = document.createElement('dialog')
  viewer.className = 'board-viewer'
  viewer.setAttribute('aria-labelledby','board-name')
  viewer.innerHTML = `
  <div class="board-tools">
    <button type="button" data-close>←</button>
    <span id="board-name" aria-live="polite"></span>
    <button type="button" data-zoom aria-pressed="false"></button>
  </div>
  <div class="board-scroll" tabindex="0"><img alt=""></div>
  <div class="board-pages">
    <button type="button" data-prev>${arrow}</button><span></span><button type="button" data-next>${arrow}</button>
  </div>`
  document.body.append(viewer)
  const pane = viewer.querySelector('.board-scroll')
  const photo = pane.querySelector('img')
  const zoom = viewer.querySelector('[data-zoom]')
  const pages = viewer.querySelector('.board-pages')
  const prev = pages.querySelector('[data-prev]')
  const next = pages.querySelector('[data-next]')
  const close = viewer.querySelector('[data-close]')
  close.textContent = text('← 返回正文','← Back to article')
  close.ariaLabel = close.textContent.slice(2)
  prev.ariaLabel = text('上一张','Previous image')
  next.ariaLabel = text('下一张','Next image')
  let active
  function setZoom(large) {
    viewer.classList.toggle('enlarged',large)
    zoom.setAttribute('aria-pressed',String(large))
    zoom.textContent = large ? text('适应窗口','Fit') : text('放大','Zoom in')
    pane.scrollTo(0,0)
  }
  function showPhoto() {
    const {items,index} = active
    const {url,title} = items[index]
    photo.src = items.length === 1 && active.image.currentSrc || url
    photo.alt = title
    viewer.querySelector('#board-name').textContent = title
    pages.hidden = items.length === 1
    pages.querySelector('span').textContent = count(index,items.length)
    prev.disabled = index === 0
    next.disabled = index === items.length - 1
    setZoom(false)
  }
  function move(step) {
    if (!active.items[active.index + step]) return
    active.select(active.index + step)
    showPhoto()
  }
  prev.onclick = () => move(-1)
  next.onclick = () => move(1)
  close.onclick = () => viewer.close()
  viewer.onkeydown = e => {
    if (e.key === 'Escape') { e.stopPropagation(); return }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  zoom.onclick = () => setZoom(!viewer.classList.contains('enlarged'))
  photo.onclick = e => {
    const rect = photo.getBoundingClientRect()
    const x = (e.clientX-rect.left)/rect.width, y = (e.clientY-rect.top)/rect.height
    zoom.click()
    if (viewer.classList.contains('enlarged')) {
      pane.scrollTo(x*photo.width-pane.clientWidth/2, y*photo.height-pane.clientHeight/2)
    }
  }
  function render(board,items,index=0) {
    if (!items.length) return
    if (!items[index]) index = 0
    const hero = document.createElement('button')
    hero.type = 'button'
    hero.className = 'board-open'
    hero.setAttribute('aria-haspopup','dialog')
    const image = new Image()
    image.loading = 'lazy'
    const picture = document.createElement('picture')
    if (items.length === 1 && items[0].url.includes('poster-workflow-')) {
      const mobile = document.createElement('source')
      mobile.media = '(max-width: 599px)'
      mobile.srcset = items[0].url.replace('.svg','-mobile.svg')
      picture.append(mobile)
      hero.classList.add('board-workflow')
    }
    picture.append(image)
    const enlarge = document.createElement('span')
    enlarge.className = 'board-expand'
    enlarge.innerHTML = expand
    hero.append(picture,enlarge)
    const caption = document.createElement('figcaption')
    const multiple = items.length > 1
    const info = document.createElement('span')
    info.className = 'board-info'
    info.setAttribute('aria-live','polite')
    info.setAttribute('aria-atomic','true')
    const number = document.createElement('span')
    number.className = 'board-count'
    const title = document.createElement('span')
    if (multiple) info.append(number)
    info.append(title)
    caption.append(info)
    const strip = document.createElement('div')
    strip.className = 'board-strip'
    const nav = document.createElement('div')
    nav.className = 'board-nav'
    if (multiple) {
      nav.innerHTML = `<button type="button" data-prev>${arrow}</button><button type="button" data-next>${arrow}</button>`
      nav.firstElementChild.ariaLabel = prev.ariaLabel
      nav.lastElementChild.ariaLabel = next.ariaLabel
      nav.firstElementChild.onclick = () => gallery.select(gallery.index - 1)
      nav.lastElementChild.onclick = () => gallery.select(gallery.index + 1)
      caption.append(nav,strip)
    }
    if (multiple && !board.hasAttribute('aria-label')) board.ariaLabel = text('图集，','Gallery, ') + items[0].title
    const gallery = {items, image, index:0, select(index) {
      this.index = index
      const item = items[index]
      image.src = item.url
      image.alt = item.title
      hero.ariaLabel = text('查看大图，','Enlarge image, ') + item.title
      title.textContent = item.title
      if (!multiple) return
      number.textContent = count(index,items.length)
      nav.firstElementChild.disabled = index === 0
      nav.lastElementChild.disabled = index === items.length - 1
      Array.from(strip.children).forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)))
    }}
    board.onkeydown = event => {
      if (!multiple || event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
      event.preventDefault()
      const last = items.length - 1
      const target = {Home:0, End:last, ArrowLeft:gallery.index-1, ArrowRight:gallery.index+1}[event.key]
      gallery.select(Math.max(0,Math.min(target,last)))
      if (event.target !== hero) strip.children[gallery.index].focus({preventScroll:true})
    }
    hero.onclick = () => {
      active = gallery
      showPhoto()
      viewer.showModal()
    }
    if (items.length > 1) items.forEach((item,i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.title = item.title
      button.ariaLabel = count(i,items.length) + ' ' + item.title
      const mini = new Image()
      mini.alt = ''
      mini.loading = 'lazy'
      // Only the selected board and the zoom viewer need the full image.
      const thumb = item.url.replace(/((?:^|\/)images\/reviewed\/(?:ai-insights|aesthetics|poster)-[\w-]+)\.(?:jpeg|webp)$/, '$1-192w.webp')
      if (thumb !== item.url) mini.addEventListener('error', () => { mini.src = item.url }, {once:true})
      mini.src = thumb
      button.append(mini)
      button.onclick = () => gallery.select(i)
      strip.append(button)
    })
    const fallback = Array.from(board.childNodes)
    image.onerror = () => board.replaceChildren(...fallback)
    gallery.select(index)
    if (board.matches('.snapshot-photo')) board.replaceChildren(hero)
    else board.replaceChildren(hero, caption)
    board.classList.add('board-gallery')
    board.classList.toggle('board-multiple',multiple)
    return gallery
  }
  return {viewer,render}
}
