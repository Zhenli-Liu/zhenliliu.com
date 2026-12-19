(() => {
  const journal = document.querySelector('.site-journal')
  const compact = matchMedia('(max-width: 699px)')
  function setMenuLayout() {
    journal.querySelector('.chapter-menu').open = !compact.matches
  }
  setMenuLayout()
  compact.addEventListener('change', setMenuLayout)

  function showPanel(button, buttons) {
    for (const option of buttons) {
      document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button
    }
  }
  function choose(selector, change = showPanel) {
    const buttons = journal.querySelectorAll(selector + ' button')
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const option of buttons) {
          option.setAttribute('aria-pressed', String(button === option))
        }
        change(button, buttons)
      })
    }
  }
  // Keep the real menu and gallery interactive inside a fixed-width viewport.
  const preview = journal.querySelector('#system-preview')
  const stage = preview.querySelector('.layout-stage')
  const canvas = stage.querySelector('.layout-canvas')
  const lines = canvas.querySelector('.layout-lines')
  const grid = preview.querySelector('.example-grid')
  const controls = journal.querySelector('.map-controls')
  const widths = preview.querySelectorAll('[data-width]')
  let page, frame, width

  function fitPreview() {
    if (preview.hidden || !stage.clientWidth) return
    const doc = frame?.contentDocument
    canvas.style.width = width + 'px'
    const galleryHeight = doc?.querySelector('.additional-works')?.offsetHeight
    const height = galleryHeight || (width === 1440 ? 840 : 680)
    const scale = Math.min(1, stage.clientWidth / width, 560 / height)
    canvas.style.height = height + 'px'
    canvas.style.transform = 'scale(' + scale + ')'
    stage.style.height = Math.ceil(height * scale) + 'px'
    drawGrid()
  }

  function drawGrid() {
    if (lines.hidden) return
    const region = frame?.contentDocument?.querySelector(page === 'tate' ? '.reading-layout' : '#additional-gallery')
    lines.replaceChildren()
    if (!region) return
    const rect = region.getBoundingClientRect()
    function mark(left, right) {
      if (right <= left) return
      const band = document.createElement('i')
      band.style.left = left + 'px'
      band.style.width = (right - left) + 'px'
      lines.append(band)
    }
    if (page === 'index') {
      for (const card of region.children) {
        const box = card.getBoundingClientRect()
        mark(Math.max(rect.left, box.left), Math.min(rect.right, box.right))
      }
    } else {
      const style = getComputedStyle(region)
      let left = rect.left
      for (const track of style.gridTemplateColumns.split(' ').map(parseFloat)) {
        mark(left, left + track)
        left += track + parseFloat(style.columnGap)
      }
    }
  }

  function showExample(reset = false) {
    if (!page) return
    const zh = document.documentElement.lang.startsWith('zh')
    const lang = zh ? 'zh' : 'en'
    const tate = page === 'tate'
    const labels = tate ? [
      ['12 栏 · 目录占 3 栏，正文占 9 栏', '单栏 · 目录在正文上方'],
      ['12 columns · 3 for the menu, 9 for the article', 'One column · Menu above the article']
    ] : [
      ['4 张卡片并排', '2 张卡片并排', '卡片占画廊宽度的 76%'],
      ['Four cards across', 'Two cards across', 'Cards fill 76% of the gallery width']
    ]
    const index = tate ? Number(width === 390) : [1440, 768, 390].indexOf(width)
    preview.querySelector('.layout-caption').textContent = labels[zh ? 0 : 1][index]
    for (const el of preview.querySelectorAll('[data-source]')) el.hidden = el.dataset.source !== page
    for (const el of widths) el.setAttribute('aria-pressed', Number(el.dataset.width) === width)
    grid.title = zh ? '叠加栅格' : 'Overlay grid'
    grid.setAttribute('aria-label', grid.title)
    const src = page + '.html?lang=' + lang + '&sample=layout'
    if (frame?.getAttribute('src') !== src) {
      frame?.remove()
      canvas.classList.remove('ready')
      frame = document.createElement('iframe')
      frame.title = preview.querySelector('a[data-source="'+page+'"]').innerText
      frame.onload = async event => {
        const current = event.target
        if (frame !== current) return
        const doc = current.contentDocument
        // Crop surrounding page sections without rebuilding the components.
        const style = doc.createElement('style')
        style.textContent = `
          body > :not(main,.back-to-top), main > :not(.reading-layout,.additional-works) { display: none !important }
          html { scrollbar-width: none }
          .case-page > .reading-layout > aside { top: 32px }
          .case-page .chapter { scroll-margin-top: 32px }
          .home-page .additional-works { padding-block: 32px; }
          .home-page .additional-works * { animation: none !important }
        `
        doc.head.append(style)
        doc.querySelector('#additional-gallery')?.addEventListener('scroll', drawGrid, { passive: true })
        for (const link of doc.querySelectorAll('a:not(.toc a)')) {
          link.target = '_blank'
          link.rel = 'noopener'
        }
        await doc.fonts.ready
        if (frame !== current) return
        current.contentWindow.scrollTo({top: 0, behavior: 'instant'})
        fitPreview()
        canvas.classList.add('ready')
      }
      frame.src = src
      canvas.prepend(frame)
    }
    fitPreview()
    if (reset) {
      frame.contentWindow.scrollTo({top: 0, behavior: 'instant'})
      frame.contentDocument.querySelector('#additional-gallery')?.scrollTo({left: 0, behavior: 'instant'})
    }
  }

  new ResizeObserver(fitPreview).observe(stage)
  choose('.map-controls', button => {
    page = button.dataset.page
    journal.querySelector('#system-map').hidden = !!page
    preview.hidden = !page
    if (!page) {
      frame?.remove()
      frame = null
      return
    }
    width ??= stage.clientWidth < 500 ? 390 : 768
    showExample(true)
  })
  for (const button of journal.querySelectorAll('[data-example]')) {
    button.onclick = () => {
      const tab = controls.querySelector('[data-page="' + button.dataset.example + '"]')
      tab.focus({preventScroll: true})
      tab.click()
      if (controls.getBoundingClientRect().top < 72) tab.scrollIntoView({block: 'start'})
    }
  }
  choose('.example-widths', button => {
    width = Number(button.dataset.width)
    showExample(true)
  })
  grid.onclick = () => {
    lines.hidden = !lines.hidden
    grid.setAttribute('aria-pressed', !lines.hidden)
    drawGrid()
  }
  choose('.study-controls')
  choose('.symbol-controls')
  choose('.version-controls')

  const lab = journal.querySelector('.spacing-lab')
  function measure() {
    for (const output of journal.querySelectorAll('[data-measure]')) {
      const element = journal.querySelector(output.dataset.measure)
      output.value = parseFloat(getComputedStyle(element).fontSize).toFixed(1).replace(/\.0$/, '') + ' px'
    }
    for (const bar of lab.querySelectorAll('.gap-mark')) {
      bar.firstElementChild.textContent = bar.offsetHeight + ' px'
    }
  }
  choose('.spacing-controls', button => {
    lab.dataset.spacing = button.dataset.spacing
    lab.querySelector('.spacing-vars code:last-child').textContent =
      lab.dataset.spacing === 'even' ? '--space-4' : '--space-6'
    measure()
  })
  window.addEventListener('resize', measure)

  const cover = journal.querySelector('.entry-cover')
  const coverObserver = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('over-cover', entry.isIntersecting)
  }, { rootMargin: '-32px 0px 0px' })
  coverObserver.observe(cover)

  function localize() {
    showExample()
    const zh = document.documentElement.lang.startsWith('zh')
    for (const line of journal.querySelectorAll('.entry-title [data-line]')) {
      line.dataset.line = line.textContent
    }
    const headline = cover.querySelector('h1')
    headline.setAttribute('aria-label', headline.textContent.trim())
    for (const button of journal.querySelectorAll('.b-poster button')) {
      button.setAttribute('aria-label', zh ? '深色模式' : button.dataset.enLabel)
    }
    if (zh) document.title = '和 AI 一起搭建设计系统 | Zhenli Liu'
    const layout = journal.querySelector('.guide-shot img')
    layout.src = 'assets/portfolio-journal/layout-' + (zh ? 'zh' : 'en') + '.webp'
    layout.alt = zh ? '设计系统中的案例页布局' : 'Case layout in the design system'
    for (const link of journal.querySelectorAll('.version-shot')) {
      const file = 'assets/portfolio-journal/' + link.dataset.version + (zh ? '-zh' : '-en') + '.webp'
      link.href = file
      link.firstElementChild.src = file
      link.firstElementChild.alt = (zh ? '查看字体文档原图 · ' : 'Open typography preview · ') + link.dataset.version
    }
    measure()
    for (const image of journal.querySelectorAll('.entry-home')) {
      const file = 'assets/portfolio-journal/home-' + (zh ? 'zh' : 'en')
      image.srcset = file + '-560.webp 560w, ' + file + '.webp 1280w'
      image.src = file + '.webp'
    }
  }
  localize()
  new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })

  const gridButton = journal.querySelector('#journal-grid')
  gridButton.addEventListener('click', () => {
    const visible = journal.classList.toggle('show-grid')
    gridButton.setAttribute('aria-pressed', String(visible))
    gridButton.firstElementChild.hidden = visible
    gridButton.lastElementChild.hidden = !visible
  })

  journal.querySelector('#journal-search').addEventListener('click', () => {
    document.getElementById('open-search').click()
    const input = document.querySelector('#site-search input')
    input.value = '人机协作'
    input.dispatchEvent(new Event('input'))
  })
})()
