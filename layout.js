// Compare the actual portfolio pages at a fixed CSS viewport width.
function setupLayout(english, preview) {
  const lang = english ? 'en' : 'zh'
  const demo = document.querySelector('#layout .layout-demo')
  // Keep the embedded page at its actual CSS viewport size. Only scale the outer drawing.
  function viewport(demo) {
    const stage = demo.querySelector('.layout-stage')
    const canvas = document.createElement('div')
    canvas.className = 'layout-canvas'
    const lines = document.createElement('div')
    lines.className = 'layout-lines'
    lines.ariaHidden = 'true'
    canvas.append(lines)
    stage.append(canvas)
    let frame, width, height
    function fit() {
      if (!width || !stage.clientWidth) return
      const scale = Math.min(1, stage.clientWidth / width, 540 / height)
      canvas.style.transform = 'scale('+scale+')'
      canvas.style.width = width+'px'
      canvas.style.height = height+'px'
      stage.style.height = Math.round(height * scale)+'px'
    }
    new ResizeObserver(fit).observe(stage)

    function drawGrid() {
      const doc = frame?.contentDocument
      if (!doc) return
      const win = doc.defaultView
      lines.replaceChildren()
      if (!lines.hidden) {
        // Measure the rendered tracks, including the homepage's horizontal flex gallery.
        const region = doc.querySelector({
          home: width > 800 ? '.additional-works .project-grid' : '.featured-works .project-grid',
          case: '.case-introduction',
          about: '.experience summary', docs: '.docs-layout'
        }[frame.dataset.pageKey])
        if (!region) return
        const style = win.getComputedStyle(region)
        const gap = parseFloat(style.columnGap) || 0
        const rect = region.getBoundingClientRect()
        let left = rect.left + parseFloat(style.paddingLeft)
        let tracks
        if (style.display === 'flex') {
          tracks = [...region.children].map(el => el.getBoundingClientRect().width)
        } else if (style.display === 'grid') {
          tracks = style.gridTemplateColumns.split(' ').map(parseFloat)
        } else {
          tracks = [rect.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)]
        }
        for (const track of tracks) {
          if (left >= rect.right - 1) break
          const band = document.createElement('i')
          band.style.left = left+'px'
          band.style.width = Math.min(track,rect.right-left)+'px'
          lines.append(band)
          left += track + gap
        }
      }
    }
    function show(pageKey, size, grid = false) {
      width = size
      height = size === 1440 ? 900 : size === 768 ? 1024 : 844
      lines.hidden = !grid
      fit()
      if (frame?.dataset.pageKey === pageKey) {
        drawGrid()
        return
      }
      canvas.classList.remove('ready')
      frame?.remove()
      frame = document.createElement('iframe')
      frame.dataset.pageKey = pageKey
      frame.title = demo.querySelector('[data-page-key="'+pageKey+'"]')?.textContent || 'Tate Date'
      frame.loading = 'lazy'
      const url = {home:'index', case:'tate', about:'about', docs:'design-system'}[pageKey]
      frame.onload = event => {
        if (event.target !== frame) return
        // Leave the viewport scrollable without letting links replace the sample.
        const doc = frame.contentDocument
        doc.body.inert = true
        drawGrid()
        canvas.classList.add('ready')
        doc.fonts.ready.then(drawGrid)
      }
      frame.src = url+'.html?lang='+lang+'&sample=layout'
      canvas.prepend(frame)
    }
    return {show, clear() { frame?.remove(); frame = null }}
  }

  const example = viewport(demo)
  let width = 1440, page = 'case', grid = false
  const tabs = [...demo.querySelectorAll('[role="tab"]')]
  const panel = demo.querySelector('[role="tabpanel"]')
  const toggle = demo.querySelector('.layout-view')
  const options = demo.querySelectorAll('.layout-widths button')
  const widthSelect = demo.querySelector('.layout-width-select')
  for (const button of options) widthSelect.add(new Option(button.textContent, button.dataset.width))
  const labels = {
    home: ['精选卡跨 3 栏，小卡每行 4 张。', '精选卡宽 82%，小卡每行 2 张。', '精选卡宽 82%，小卡宽 76%。'],
    case: ['12 栏 · 栏距 28.8px', '12 栏 · 栏距 16px', '单栏 · 两侧各留 20px'],
    about: ['日期栏宽 320px，栏距 32px。', '日期栏宽约 200px，栏距 32px。', '日期和展开按钮靠右。'],
    docs: ['导航、正文、预览并排。', '导航保留，预览移到底部。', '导航折叠，预览停靠底部。']
  }
  const englishLabels = {
    home: ['Featured cards span three of four columns.', 'Featured cards take 82%. Two small cards fit across.', 'Featured cards take 82%, smaller cards 76%.'],
    case: ['12 columns · 28.8px gaps', '12 columns · 16px gaps', 'One column · 20px padding per side'],
    about: ['320px dates · 32px gaps', 'Approx. 200px dates · 32px gaps', 'Dates and controls move to the right.'],
    docs: ['Navigation, article and preview sit side by side.', 'Navigation stays on the left. The preview moves below.', 'Collapsed navigation and a bottom preview.']
  }
  function update(syncPreview = true) {
    for (const tab of tabs) {
      const selected = tab.dataset.pageKey === page
      tab.setAttribute('aria-selected', selected)
      tab.tabIndex = selected ? 0 : -1
      if (selected) panel.setAttribute('aria-labelledby', tab.id)
    }
    toggle.setAttribute('aria-pressed', grid)
    toggle.title = grid ? (english ? 'Show design' : '查看设计') : (english ? 'Show grid' : '显示栅格')
    for (const button of options) {
      button.setAttribute('aria-pressed', Number(button.dataset.width) === width)
    }
    widthSelect.value = String(width)
    demo.querySelector('.layout-caption').textContent =
      (english ? englishLabels : labels)[page][[1440,768,390].indexOf(width)]
    if (syncPreview) preview.compare(page, width)
    example.show(page, width, grid)
  }
  tabs.forEach((tab, index) => {
    tab.onclick = () => {
      page = tab.dataset.pageKey
      update()
    }
    tab.onkeydown = event => {
      const destination = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:tabs.length-1}[event.key]
      if (destination === undefined) return
      event.preventDefault()
      const next = tabs[(destination + tabs.length) % tabs.length]
      next.focus()
      next.click()
    }
  })
  toggle.onclick = () => {
    grid = !grid
    update()
  }
  function setWidth(value) {
    width = Number(value)
    update()
  }
  for (const button of options) button.onclick = () => setWidth(button.dataset.width)
  widthSelect.onchange = () => setWidth(widthSelect.value)
  return {
    activate(active, atComparison) {
      if (!active) return example.clear()
      update(atComparison)
    }
  }
}
