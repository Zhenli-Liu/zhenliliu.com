// The catalogue contains only explicitly selected, public destinations.
(() => {
  const trigger = document.getElementById('open-search')
  const docs = !!document.querySelector('.docs-sidebar')
  const root = document.documentElement
  const email = document.querySelector('.portfolio-footer a[href^="mailto:"]')?.href.slice(7)
  const t = (en, zh) => root.lang.startsWith('zh') ? zh : en
  const dialog = document.createElement('dialog')
  dialog.id = 'site-search'
  dialog.innerHTML = `
    <div class="finder-bar">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7.7"/><path d="M16 16l6 6"/></svg>
      <input type="search" autocomplete="off" spellcheck="false" autocapitalize="off" autofocus
        role="combobox" aria-controls="finder-list" aria-expanded="true" aria-autocomplete="list" enterkeyhint="go">
      <button type="button" class="finder-clear" hidden><span>×</span></button>
      <button type="button" class="finder-close"><span>esc</span><b></b></button>
    </div>
    <div class="finder-status" role="status" aria-live="polite"></div>
    <div id="finder-list" role="listbox"></div>
    <div class="finder-help" aria-hidden="true"></div>`
  document.body.append(dialog)
  const input = dialog.querySelector('input')
  const list = dialog.querySelector('#finder-list')
  const status = dialog.querySelector('.finder-status')
  const clear = dialog.querySelector('.finder-clear')
  const close = dialog.querySelector('.finder-close')
  const help = dialog.querySelector('.finder-help')
  const paths = {
    works: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    experience: 'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M12 11v3',
    docs: 'M3 6l9-4 9 4-9 4z M3 12l9 4 9-4 M3 18l9 4 9-4',
    mail: 'M2 5h20v14H2z M2 6l10 8L22 6',
    copy: 'M9 9h12v12H9z M5 15H3V3h12v2',
    language: 'M2 5h12 M8 2v3 M12 5Q11 13 3 17 M5 8q1 4 6 7 M12 21l5-13 5 13 M14 17h6',
    chapter: 'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h3',
    project: 'M2 5h8l2 3h10v12H2z M2 11h20',
    page: 'M3 3h18v18H3z M3 9h18 M9 9v12',
    interest: 'M3 3h18v18H3z M3 17l6-6 5 5 3-3 4 4 M15 8h1',
    token: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
    check: 'M4 12l5 5L20 6'
  }
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
  const normalize = text => text.normalize('NFKC').toLowerCase().replaceAll('æ','ae')
    .replace(/([a-z])([\u4e00-\u9fff])|([\u4e00-\u9fff])([a-z])/g, '$1$3 $2$4')
    .replace(/[-_·/]+/g, ' ').replace(/\s+/g, ' ').trim()
  let items, options, active, tokenMode

  function catalog() {
    const styles = getComputedStyle(root)
    const rows = portfolioSearchIndex.map(([group, target, en, zh, keywords, context]) => {
      const token = group === 'token'
      const value = token ? styles.getPropertyValue(en).trim() : ''
      const title = t(en, zh || en)
      const detail = token ? value : context && !title.includes(context) ? context : ''
      const symbol = {'index#works':'works','about#work-experience':'experience','design-system#overview':'docs'}[target]
      return { group, target, title, detail, symbol, names:[en, zh], keywords: keywords + ' ' + context + ' ' + value }
    })
    if (email) {
      rows.push({group:'page', target:'mailto:' + email, title:t('Contact me','联系我'), detail:email,
        symbol:'mail', keywords:'email contact 联系 邮箱 ' + email})
      rows.push({group:'action', target:'copy', title:t('Copy email','复制邮箱'), symbol:'copy', keywords:'copy email contact 复制邮箱 联系'})
    }
    rows.push({group:'action', target:'language', title:t('切换到中文','Switch to English'), symbol:'language',
      keywords:'language switch english chinese 中文 英文 切换语言'})
    rows.push({group:'action', target:'tokens', title:t('Browse tokens','查看设计变量'), symbol:'token',
      keywords:'design tokens CSS variables 设计变量 设计令牌'})
    return rows.map(row => {
      const names = (row.names || [row.title]).filter(Boolean).map(normalize)
      return {...row, names, terms:normalize([...names,row.keywords].join(' '))}
    })
  }

  function match(term, query) {
    // CSS references have a specific prefix. Don't match digits in unrelated values.
    if (query.startsWith('--')) {
      const prefix = query.toLowerCase()
      return items.filter(row => row.group === 'token' && row.title.startsWith(prefix))
        .sort((a, b) => Number(b.title === prefix) - Number(a.title === prefix))
    }
    const words = term.split(' ')
    const abbreviations = new Set(['ai', 'ux', 'ui'])
    const matches = []
    for (const row of items) {
      if (tokenMode && row.group !== 'token') continue
      if (!words.every(word => /^[a-z]{1,2}$/.test(word)
        ? row.terms.split(/[^a-z]+/).some(part => abbreviations.has(word) ? part === word : part.startsWith(word))
        : row.terms.includes(word))) continue
      let score = row.names.includes(term) ? 12 : row.names.some(name => name.startsWith(term)) ? 7 :
        row.names.some(name => name.includes(term)) ? 5 : 1
      if (row.group === 'project' && normalize(row.detail || row.title).includes(term)) score += 3
      if (row.group === 'practice') score += 1
      if (row.group === 'token' && !row.names.includes(term)) score -= 1
      if (docs && row.target.startsWith('design-system#')) score += 3
      matches.push({row, score})
    }
    return matches.sort((a,b) => b.score - a.score).map(hit => hit.row)
  }

  function destination(target) {
    if (target.startsWith('mailto:')) return target
    const [name, hash] = target.split('#')
    const url = new URL(name + '.html', document.baseURI)
    url.searchParams.set('lang', t('en','zh'))
    if (hash) url.hash = hash
    return url.href
  }

  function choose(i, scroll = false) {
    options[active]?.setAttribute('aria-selected','false')
    active = i
    const option = options[i]
    if (!option) return
    input.setAttribute('aria-activedescendant', option.id)
    option.setAttribute('aria-selected','true')
    if (scroll) option.scrollIntoView({block:'nearest',behavior:'instant'})
  }

  function group(title, rows, type = '') {
    if (!rows.length) return
    const section = document.createElement('div')
    section.className = 'finder-group ' + type
    section.setAttribute('role','group')
    section.setAttribute('aria-label', title)
    const heading = document.createElement('div')
    heading.className = 'finder-heading'
    heading.textContent = title
    section.append(heading)
    for (const row of rows) {
      const action = ['topic','action'].includes(row.group)
      const el = document.createElement(action ? 'button' : 'a')
      if (action) el.type = 'button'
      else el.href = destination(row.target)
      const i = options.length
      el.className = 'finder-option'
      el.id = 'finder-option-' + i
      el.tabIndex = -1
      el.setAttribute('role','option')
      el.setAttribute('aria-selected','false')
      if (row.group === 'practice') {
        const image = document.createElement('img')
        image.alt = ''
        image.src = 'assets/ninebot/images/covers/' + row.target.split('#practice-')[1] + '.webp'
        const cover = document.createElement('div')
        cover.className = 'finder-cover'
        cover.append(image)
        el.append(cover)
      } else if (row.group === 'token' && /^#[a-f0-9]{6}$/i.test(row.detail)) {
        const swatch = document.createElement('i')
        swatch.style.backgroundColor = row.detail
        el.append(swatch)
      } else if (row.group !== 'topic') el.innerHTML = icon(row.symbol || row.group)
      const text = document.createElement('span')
      text.textContent = row.title
      el.append(text)
      if (row.detail) {
        const detail = document.createElement('small')
        detail.textContent = row.detail
        el.append(detail)
      }
      el.onpointermove = e => { if (e.pointerType === 'mouse' && i !== active) choose(i) }
      el.onmousedown = e => { if (e.button === 0) e.preventDefault() }
      el.onclick = e => {
        if (row.group === 'topic' || row.target === 'tokens') {
          tokenMode = row.target === 'tokens'
          input.value = tokenMode ? '' : row.title
          update()
          input.focus()
        } else if (row.target === 'copy') copyEmail(el)
        else if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          dialog.close()
          if (row.target === 'language') document.querySelector('.home-header .language-toggle').click()
          else if (el.hash && el.href === location.href) revealTarget()
        }
      }
      options.push(el)
      section.append(el)
    }
    list.append(section)
  }

  async function copyEmail(el) {
    try {
      await navigator.clipboard.writeText(email)
      el.innerHTML = icon('check')
      status.textContent = t('Email copied','邮箱已复制')
      el.append(status.textContent)
    } catch {
      input.value = email
      update()
      input.select()
      status.textContent = t('Select Copy to copy this address','请选择「复制」来复制邮箱')
    }
  }

  function update() {
    input.placeholder = tokenMode ? t('Search token names or values','搜索变量名或数值') :
      docs ? t('Search tokens, sections and projects','搜索变量、章节和项目') :
        t('Search projects, topics and more','搜索项目、主题和经历')
    input.setAttribute('aria-label',input.placeholder)
    const query = input.value.trim()
    clear.hidden = !input.value && !tokenMode
    input.removeAttribute('aria-activedescendant')
    list.replaceChildren()
    list.scrollTop = 0
    options = []
    active = -1
    const labels = {
      page:t('Pages','页面'), project:t('Projects','项目'), practice:t('Research practices','研究实践'),
      chapter:t('Chapters','案例章节'), docs:t('Design System','设计系统'), token:t('Design tokens','设计变量'),
      experience:t('Experience & education','经历与教育'), interest:t('Interests','兴趣'), action:t('Actions','快捷操作')
    }
    const term = normalize(query)
    const rows = query || tokenMode ? match(term, query) : []
    status.textContent = ''
    if (rows.length) {
      const grouped = new Map()
      for (const row of rows) {
        if (!grouped.has(row.group)) grouped.set(row.group, [])
        grouped.get(row.group).push(row)
      }
      for (const [key, results] of grouped) group(labels[key], results)
      status.textContent = t(rows.length + ' results','找到 ' + rows.length + ' 项')
    } else {
      if (term) {
        const empty = document.createElement('div')
        empty.className = 'finder-empty'
        empty.textContent = status.textContent = t('No matches. Try another topic.', '没有找到匹配结果，试试其他主题。')
        list.append(empty)
      } else {
        const shortcuts = docs
          ? ['design-system#colors','design-system#type','design-system#brand-motion','design-system#adoption']
          : ['index#works','about#work-experience','design-system#overview','mailto:' + email]
        group(t('Quick access','快速访问'),shortcuts.map(key => items.find(r => r.target === key)).filter(Boolean))
      }
      const topics = docs ? ['Typography','Spacing','Motion','Accordion','Halo'] :
        ['Design research','AI','Mobility','Service design','Interaction']
      const translated = docs ? ['字体','间距','动效','折叠面板','光环'] :
        ['设计研究','AI','出行','服务设计','交互']
      group(t('Explore by topic','按主题探索'),topics.map((name,i) => ({group:'topic',title:t(name,translated[i])})), 'finder-chips')
      group(labels.action,items.filter(r => r.group === 'action' && !(tokenMode && r.target === 'tokens')), 'finder-actions')
    }
    if (rows.length) choose(0)
  }

  function resize() {
    const viewport = window.visualViewport
    dialog.style.setProperty('--available', (viewport?.height || innerHeight) + 'px')
    dialog.style.setProperty('--offset', (viewport?.offsetTop || 0) + 'px')
  }
  function open(tokensOnly = false) {
    if (dialog.open || document.querySelector('dialog[open]')) return
    document.querySelector('.menu-button[aria-expanded=true]')?.click()
    tokenMode = tokensOnly
    input.value = ''
    dialog.setAttribute('aria-label', t('Portfolio search','全站搜索'))
    list.setAttribute('aria-label',t('Search results','搜索结果'))
    clear.setAttribute('aria-label',t('Clear','清空'))
    close.setAttribute('aria-label',t('Close','关闭'))
    close.querySelector('b').textContent = t('Cancel','取消')
    help.innerHTML = '<span>↑ ↓　' + t('Navigate','选择') + '</span><span>↵　' + t('Open','打开') +
      '</span><span>' + (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K') + '</span>'
    items = catalog()
    update()
    resize()
    dialog.showModal()
    input.focus({preventScroll:true})
    window.visualViewport?.addEventListener('resize',resize)
    window.visualViewport?.addEventListener('scroll',resize)
  }
  dialog.onclose = () => {
    window.visualViewport?.removeEventListener('resize',resize)
    window.visualViewport?.removeEventListener('scroll',resize)
  }
  dialog.onclick = event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  }
  close.onclick = () => dialog.close()
  clear.onclick = () => { input.value = ''; tokenMode = false; update(); input.focus() }
  input.oninput = update
  input.onkeydown = e => {
    if (e.isComposing || e.keyCode === 229) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      dialog.close()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const next = e.key === 'ArrowDown' ? active+1 : active < 0 ? options.length-1 : active-1
      choose((next + options.length) % options.length, true)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      options[active]?.click()
    }
  }
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.altKey || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
    e.preventDefault()
    if (!e.repeat) dialog.open ? dialog.close() : open()
  })
  trigger.setAttribute('aria-label', t('Search portfolio','搜索全站'))
  trigger.onclick = () => open()
  document.querySelector('#example-search')?.addEventListener('click', () => open(true))

  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1))
    if (target?.matches('.experience details')) {
      if (!target.open || target.querySelector('.accordion-track[inert]')) target.querySelector('summary').click()
      target.scrollIntoView({behavior:'instant'})
    } else if (target?.matches('.j-plate') && !document.querySelector('.j-reader[open]')) {
      target.click()
      history.replaceState(history.state, '', location.pathname + location.search + '#project-index')
    }
  }
  if (location.hash === '#search') {
    history.replaceState(history.state, '', location.pathname + location.search + (docs ? '#overview' : ''))
    open()
  }
  window.addEventListener('hashchange',revealTarget)
  revealTarget()
})()
