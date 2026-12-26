(() => {
  const form = document.querySelector('.review-cover')
  const dialog = document.querySelector('#review-dialog')
  const input = form.querySelector('input')
  const status = form.querySelector('[role=status]')
  const submit = form.querySelector('button')
  const reader = dialog.querySelector('.review-reader')
  const close = dialog.querySelector('.review-close')
  const t = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en

  // Sample the face and its diagonal extrusion once per layout.
  function drawCover() {
    const canvas = form.querySelector('canvas')
    const ctx = canvas.getContext('2d')
    const mask = document.createElement('canvas')
    const pen = mask.getContext('2d', {willReadFrequently: true})
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const rest = {x: .5, y: .42, strength: 0}
    const position = {...rest}
    let target = rest, frame, width, height, size, cells

    function layout() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (!width || !height) return
      const scale = Math.min(3, Math.max(2, devicePixelRatio))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      const compact = width < 720
      size = Math.min(width * .54, height * (compact ? .85 : .68))
      const cx = width / 2, cy = height * (compact ? .485 : .415)
      mask.width = width
      mask.height = height
      pen.font = '750 ' + size + 'px "Albert Sans", sans-serif'
      pen.letterSpacing = -.055 * size + 'px'
      pen.textAlign = 'center'
      pen.fillText('24', cx - size * .024, cy + pen.measureText('24').actualBoundingBoxAscent / 2)
      const pixels = pen.getImageData(0, 0, width, height).data
      const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height &&
        pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 90

      const step = Math.max(3.5, Math.min(size / 50, 7.8))
      const row = step * 1.31
      const columns = Math.ceil(width / step)
      const depth = Math.ceil(size * .125 / step)
      cells = []
      for (let j = 0; j * row < height; j++) {
        const y = cy + (j - Math.round(cy / row)) * row
        for (let i = 0; i < columns; i++) {
          const x = cx + (i - columns / 2) * step
          if (inside(x, y)) {
            const edge = !inside(x - step, y) || !inside(x + step, y) ||
              !inside(x, y - row) || !inside(x, y + row)
            cells.push({x, y, d: 0, glyph: edge ? '#' : j % 2 ? '·' : '+'})
          } else {
            for (let d = 1; d <= depth; d++) {
              if (!inside(x + d * step, y - d * step * .74)) continue
              cells.push({x, y, d, glyph: d === 1 ? '@' : (i + j) % 3 === 0 ? '%' : '/'})
              break
            }
          }
        }
      }
      ctx.font = '600 ' + step * 1.56 + 'px "SFMono-Regular", Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#101012'
      paint()
    }

    function paint() {
      if (!cells || !width || !height) return
      const {x: px, y: py, strength} = position
      ctx.clearRect(0, 0, width, height)
      for (const {x, y, d, glyph} of cells) {
        if (d) {
          ctx.globalAlpha = Math.max(0, 1 - d * .042)
          ctx.fillText(glyph, x - strength * (px - .5) * d * 2.8, y - strength * (py - .5) * d * 2)
        } else {
          const near = Math.max(0, 1 - Math.hypot(x - px * width, y - py * height) * 2.7 / size)
          ctx.globalAlpha = glyph === '#' ? 1 : .16 + strength * near * .68
          ctx.fillText(glyph, x, y)
        }
      }
    }

    function animate() {
      let moving = false
      for (const key of ['x', 'y', 'strength']) {
        position[key] += (target[key] - position[key]) * .23
        if (Math.abs(position[key] - target[key]) > .003) moving = true
        else position[key] = target[key]
      }
      paint()
      frame = moving ? requestAnimationFrame(animate) : null
    }
    function aim(next) {
      target = next
      if (!frame) frame = requestAnimationFrame(animate)
    }
    function follow(e) {
      if (reduced.matches || !e.isPrimary) return
      const rect = canvas.getBoundingClientRect()
      aim({x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height, strength: 1})
    }
    canvas.addEventListener('pointermove', follow)
    canvas.addEventListener('pointerdown', follow)
    canvas.addEventListener('pointerleave', () => aim(rest))
    canvas.addEventListener('pointercancel', () => aim(rest))
    canvas.addEventListener('pointerup', e => { if (e.pointerType === 'touch') aim(rest) })
    reduced.addEventListener('change', () => {
      target = rest
      Object.assign(position, rest)
      paint()
    })
    new ResizeObserver(layout).observe(canvas)
  }
  document.fonts.load('750 350px "Albert Sans"').then(drawCover, drawCover)
  close.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  })
  // Keep the cover empty until the visitor chooses to enter a password.
  input.addEventListener('focus', () => {
    if (!submit.disabled) input.readOnly = false
  })
  input.addEventListener('blur', () => {
    if (!input.value) input.readOnly = true
  })
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid')
    status.textContent = ''
  })

  let request, clearReading
  function lock() {
    request?.abort()
    clearReading?.()
    clearReading = null
    form.reset()
    input.removeAttribute('aria-invalid')
    submit.disabled = false
    input.readOnly = !input.matches(':focus')
    status.textContent = ''
    reader.replaceChildren()
  }
  dialog.addEventListener('close', lock)
  form.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      lock()
      input.blur()
    }
  })
  window.addEventListener('pagehide', () => {
    dialog.close()
    lock()
  })

  async function decrypt(bytes, password) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
      'PBKDF2', false, ['deriveKey'])
    const aes = await crypto.subtle.deriveKey({
      name: 'PBKDF2', salt: bytes.slice(0, 16), iterations: 600000, hash: 'SHA-256'
    }, key, {name: 'AES-GCM', length: 256}, false, ['decrypt'])
    return crypto.subtle.decrypt({name: 'AES-GCM', iv: bytes.slice(16, 28)}, aes, bytes.slice(28))
  }

  function read(contents) {
    const blocks = JSON.parse(new TextDecoder().decode(contents))
    const article = document.createElement('article')
    article.lang = 'zh-CN'
    article.tabIndex = 0
    article.setAttribute('aria-labelledby', 'review-name')
    const sections = []
    const numbers = []
    const words = typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter('zh', {granularity: 'word'}) : null
    const add = (parent, tag, style, text) => {
      const el = document.createElement(tag)
      el.className = 'review-' + style
      if (text) el.textContent = text
      parent.append(el)
      return el
    }
    // The cover, numbered chapters and dated afterword share one scroll area.
    let section = add(article, 'section', 'intro')
    sections.push(section)
    for (const [index, [kind, text]] of blocks.entries()) {
      if (kind === 'meta' && blocks[index + 1]?.[0] === 'heading') {
        const numbered = /^\d{2}$/.test(text)
        section = add(article, 'section', numbered ? 'chapter' : 'afterword')
        sections.push(section)
        if (numbered) numbers.push(text)
      }
      const line = add(section, kind === 'heading' ? 'h3' : 'p', kind, text)
      // Keep short Chinese words together when balancing display lines.
      if (words && ['heading', 'closing', 'emphasis', 'quote'].includes(kind)) {
        line.replaceChildren()
        for (const {segment, isWordLike} of words.segment(text)) {
          if (isWordLike && segment.length > 1) add(line, 'span', 'word', segment)
          else line.append(segment)
        }
      }
    }

    const total = String(numbers.length).padStart(2, '0')
    const labels = [t('Intro', '开篇'), ...numbers.map(n => n + ' / ' + total), t('Afterword', '后记')]
    const navigation = dialog.querySelector('.review-nav')
    const select = navigation.querySelector('select')
    const current = navigation.querySelector('span')
    const progress = dialog.querySelector('.review-progress')
    select.setAttribute('aria-label', t('Jump to section', '跳转到章节'))
    select.replaceChildren(...sections.map((part, i) => {
      const title = part.querySelector('h3')?.textContent
      return new Option(numbers[i - 1] ? numbers[i - 1] + '　' + title : labels[i], i)
    }))
    reader.replaceChildren(article)
    status.textContent = ''
    dialog.showModal()
    close.focus({preventScroll: true})

    const top = part => part.getBoundingClientRect().top - article.getBoundingClientRect().top
    function update() {
      const range = article.scrollHeight - article.clientHeight
      const fraction = range > 0 ? Math.max(0, Math.min(1, article.scrollTop / range)) : 1
      progress.style.transform = 'scaleX(' + fraction + ')'
      const line = Math.min(140, article.clientHeight * .28)
      let active = sections.length - 1
      if (range - article.scrollTop > 1) {
        while (active > 0 && top(sections[active]) > line) active--
      }
      if (select.selectedIndex !== active) select.selectedIndex = active
      if (current.textContent !== labels[active]) current.textContent = labels[active]
    }
    select.onchange = () => {
      const part = sections[select.selectedIndex]
      article.scrollTop = select.selectedIndex ? article.scrollTop + top(part) - 28 : 0
      article.focus({preventScroll: true})
      update()
    }
    article.addEventListener('scroll', update, {passive:true})
    const observer = new ResizeObserver(update)
    observer.observe(article)
    sections.forEach(part => observer.observe(part))
    clearReading = () => {
      observer.disconnect()
      article.removeEventListener('scroll', update)
      select.onchange = null
      select.replaceChildren()
      current.textContent = ''
      progress.style.transform = 'scaleX(0)'
    }
    update()
  }

  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (submit.disabled) return
    if (!input.value) {
      input.focus()
      return
    }
    if (!window.crypto?.subtle) {
      status.textContent = t('Please open this page over HTTPS.', '请通过 HTTPS 打开此页。')
      return
    }
    request = new AbortController()
    const {signal} = request
    submit.disabled = input.readOnly = true
    status.textContent = t('Unlocking…', '正在解锁…')
    try {
      const response = await fetch('assets/review-24.enc', {signal, cache: 'no-store'})
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Document unavailable')
      }
      const bytes = await response.arrayBuffer()
      if (signal.aborted) return
      const contents = await decrypt(bytes, input.value)
      if (signal.aborted) return
      form.reset()
      read(contents)
    } catch (error) {
      if (signal.aborted) return
      if (error.name === 'OperationError') {
        input.setAttribute('aria-invalid', 'true')
        status.textContent = t('Incorrect password. Please try again.', '密码不正确，请重试。')
      } else {
        status.textContent = t('Unable to load the essay. Please try again later.', '暂时无法加载，请稍后再试。')
      }
      input.readOnly = false
      input.focus()
      input.select()
    } finally {
      if (!signal.aborted) {
        submit.disabled = false
        input.readOnly = dialog.open
      }
    }
  })
})()
