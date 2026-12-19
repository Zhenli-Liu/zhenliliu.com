// Each row pairs a real token with bilingual usage notes and a compact sample.
function buildFoundations(english, renderToken) {
  const pages = {
    effects: {
      anatomy: [
        ['radius-media','媒体边界','Media edges','直角保留原图的完整边缘。','Square corners preserve the complete image.'],
        ['radius-control','控件圆角','Control corners','用轻微圆角勾勒交互区域。','Use a small radius to shape interactive areas.'],
        ['blur-layer-4','背景模糊','Backdrop blur','弱化背景细节，让前景文字更清楚。','Soften details behind foreground text.']
      ],
      variants: [
        ['blur-layer-1','页头上沿','Top edge','最强的模糊层位于导航区域上方。','The strongest blur sits along the top of the header.'],
        ['blur-layer-8','页头下沿','Bottom edge','最轻的一层让图片细节逐渐显现。','The lightest layer brings image details back into focus.']
      ],
      do: ['在浅色与深色封面上分别检查导航对比度。','Check navigation contrast over both light and dark covers.'],
      avoid: ['仅靠模糊保证文字清晰，忽略不支持滤镜的环境。','Avoid relying on blur alone when filters are unavailable.']
    },
    motion: {
      anatomy: [
        ['duration-normal','时长','Duration','决定从起始状态到结束状态所用的时间。','Set the time between the initial and final states.'],
        ['ease-out','缓动曲线','Easing','让运动在接近目标时减速。','Slow the movement as it approaches its destination.'],
        ['focus-width','焦点反馈','Focus indicator','让键盘用户看清当前操作位置。','Show keyboard users which control has focus.']
      ],
      variants: [
        ['duration-fast','快速反馈','Quick feedback','适合短距离移动和轻量控件反馈。','Use for short movements and immediate feedback.'],
        ['motion-header','导航过渡','Header transition','预览导航图标的过渡节奏。','Preview how the navigation icon moves.']
      ],
      do: ['响应系统的减少动态效果偏好，保留最终状态。','Respect reduced motion and keep the final state visible.'],
      avoid: ['让用户必须等待装饰动画结束才能操作。','Avoid blocking interaction until decorative motion finishes.']
    }
  }

  const t = (zh,en) => english ? en : zh
  const examples = {
    effects: ['.glass-header', ['background: transparent;'], ['background: var(--color-canvas);']],
    motion: ['.nav-link', ['transition: all 400ms ease;'], ['transition: color var(--motion-header);']],
  }
  function addDiff(section, before) {
    const groups = [examples[section.id]]
    if (section.id === 'effects') {
      groups.push(['@supports (backdrop-filter: blur(1px))', [], [
        '.glass-header {','  background: rgb(255 255 255 / 72%);','  backdrop-filter: blur(var(--blur-layer-4));','}']])
    }
    const block = document.createElement('pre')
    block.tabIndex = 0
    block.setAttribute('aria-label', t('CSS 修改示例','CSS change example'))
    renderCodeDiff(block,groups)
    before.before(block)
  }
  const labels = {
    usage: t('用于','Usage'), anatomy: t('结构','Anatomy'), variants: t('变体与状态','Variants & states'),
    tokens: t('关联变量','Tokens used'), guidance: t('使用建议','Do & don’t')
  }
  const heading = (name,id) => {
    const node = document.createElement('h2')
    node.id = id
    node.textContent = labels[name]
    return node
  }
  document.querySelector('.token-preview').id = 'foundation-live'
  for (const [id,page] of Object.entries(pages)) {
    const section = document.getElementById(id)
    const tokens = [...section.querySelectorAll('[data-copy]')]
    const styles = getComputedStyle(document.documentElement)
    const values = Object.fromEntries(tokens.map(({dataset:{copy}}) =>
      [copy,styles.getPropertyValue(copy).trim()]))
    const title = section.querySelector('h1')
    const original = [...section.children].slice(1)
    let usage = original.shift()
    usage.classList.remove('section-note')
    section.replaceChildren(title, heading('usage',id+'-usage'), usage)
    const lead = document.createElement('p')
    lead.textContent = t('选择条目，在实时预览中查看对应变量的效果。','Select a row to see its token in the live preview.')
    section.append(heading('anatomy',id+'-anatomy'),lead)
    for (const group of ['anatomy','variants']) {
      if (group === 'variants') section.append(heading(group,id+'-variants'))
      const list = document.createElement('ul')
      list.className = 'case-options'
      for (const [key,zh,en,detail,description] of page[group]) {
        const token = tokens.find(button => button.id === key)
        if (!section.dataset.initialToken) section.dataset.initialToken = key
        const row = document.createElement('li')
        row.innerHTML = '<button type="button" aria-controls="foundation-live"><span class="foundation-mini" aria-hidden="true"></span><span><strong></strong></span></button>'
        const button = row.firstElementChild
        button.dataset.example = key
        button.querySelector('strong').textContent = t(zh,en)
        button.lastElementChild.append(t(detail,description))
        const mini = button.firstElementChild
        mini.style.setProperty('--example','var(--'+key+')')
        if (id === 'motion') mini.textContent = '→'
        const select = () => renderToken(token)
        button.onclick = button.onfocus = select
        button.onpointerenter = event => { if(event.pointerType === 'mouse') select() }
        list.append(row)
      }
      section.append(list)
    }
    const links = document.createElement('div')
    links.className = 'token-links'
    for (const [key] of [...page.anatomy,...page.variants]) {
      const link = document.createElement('a')
      link.href = '#'+key
      link.append(document.createElement('code'))
      link.firstChild.textContent = '--'+key
      links.append(link)
    }
    section.append(heading('tokens',id+'-tokens'),links)
    for (const node of original) {
      if (node.matches('h2')) {
        const sub = document.createElement('h3')
        if (node.id) sub.id = node.id
        sub.append(...node.childNodes)
        section.append(sub)
      } else section.append(node)
    }
    section.append(heading('guidance',id+'-guidance'))
    for (const [icon,label,copy] of [['✅',t('建议','Do'),page.do],['⚠️',t('避免','Avoid'),page.avoid]]) {
      const rule = document.createElement('h3')
      rule.className = 'case-rule-title'
      rule.innerHTML = '<span aria-hidden="true">'+icon+'</span> '+label
      const list = document.createElement('ul')
      list.className = 'case-spec-list'
      list.innerHTML = '<li><span aria-hidden="true">↳</span><span></span></li>'
      list.querySelector('span:last-child').textContent = t(...copy)
      section.append(rule,list)
    }

    const prompt = [
      t('请为我的作品集实现以下'+title.textContent+'规范。','Apply these '+title.textContent.toLowerCase()+' rules to my portfolio.'),
      ...[...page.anatomy,...page.variants].map(([key,zh,en,detail,description]) =>
        t(detail,description)+' '+('--'+key)+' ('+values['--'+key]+')'),
      t(...page.do),t(...page.avoid)
    ].join('\n')
    const source = addSource(section,tokens,values,prompt)
    addDiff(section,source)
  }

  // Typography follows the portfolio examples in the HTML, with the same exports as other foundations.
  const type = document.getElementById('type')
  const typeTokens = [...type.querySelectorAll('[data-copy]')]
  const keys = [...typeTokens.map(button => button.dataset.copy),
    ...[...type.querySelectorAll('[data-role-font]')].map(row => row.dataset.roleFont)]
  const styles = getComputedStyle(type)
  const typeValues = Object.fromEntries(keys.map(key => [key, styles.getPropertyValue(key).trim()]))
  addSource(type,typeTokens,typeValues)

  const spacing = document.getElementById('spacing')
  const gaps = [...spacing.querySelectorAll('[data-copy]')]
  const spacingValues = Object.fromEntries(gaps.map(({dataset:{copy}}) =>
    [copy, styles.getPropertyValue(copy).trim()]))
  // Include both article insets, even when the download starts on a phone.
  spacingValues['--docs-top'] = spacingValues['--space-12']
  addSource(spacing,gaps,spacingValues,null,{media:{'(max-width: 680px)':{'--docs-top':'28px'}}})

  const layout = document.getElementById('layout')
  const layoutTokens = [...layout.querySelectorAll('[data-copy]')]
  const layoutValues = Object.fromEntries(layoutTokens.map(({dataset:{copy}}) =>
    [copy, styles.getPropertyValue(copy).trim()]))
  const {base,media} = JSON.parse(document.getElementById('layout-breakpoints').textContent)
  addSource(layout,layoutTokens,{...layoutValues,...base},null,{media})

  const colors = document.getElementById('colors')
  const swatches = [...colors.querySelectorAll('[data-copy]')]
  const palette = node => {
    const style = getComputedStyle(node)
    return Object.fromEntries(swatches.map(({dataset:{copy}}) => [copy,style.getPropertyValue(copy).trim()]))
  }
  const light = palette(colors)
  const dark = palette(colors.querySelector('.palette-dark'))
  const overrides = Object.fromEntries(Object.entries(dark).filter(([key,value]) => light[key] !== value))
  addSource(colors,swatches,light,null,{dark:overrides})

  function addSource(section,tokens,values,prompt,variants = {}) {
    const id = section.id
    const source = document.createElement('div')
    source.className = 'case-source'
    const controls = document.createElement('div')
    controls.className = 'case-source-controls'
    source.append(controls)
    const rules = (selector,map) => selector+' {\n'+Object.entries(map).map(([key,value])=>'  '+key+': '+value+';').join('\n')+'\n}'
    let css = rules(':root',values)
    if (variants.dark) css += '\n'+rules('html[data-home-theme="dark"]',variants.dark)
    for (const [query, changes] of Object.entries(variants.media || {})) {
      css += '\n@media '+query+' {\n  '+rules(':root',changes).replaceAll('\n','\n  ')+'\n}'
    }
    const formats = {prompt,css,json:JSON.stringify({...values,...variants},null,2)}
    for (const format of prompt ? ['preview','prompt','css','json'] : ['css','json']) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = format === 'preview' ? t('预览','Preview') : format === 'prompt' ? 'Prompt' : format.toUpperCase()
      button.setAttribute('aria-pressed',format === 'css')
      controls.append(button)
      const pane = document.createElement('div')
      pane.id = id+'-source-'+format
      pane.hidden = button.getAttribute('aria-pressed') !== 'true'
      button.setAttribute('aria-controls',pane.id)
      if (format === 'preview') {
        pane.innerHTML = '<div class="preview-stage"></div><code class="preview-name"></code><div class="preview-value"></div>'
      } else {
        const block = document.createElement('pre')
        block.tabIndex = 0
        block.setAttribute('aria-label',format.toUpperCase())
        block.textContent = formats[format]
        if (format !== 'prompt') {
          const link = document.createElement('a')
          link.setAttribute('aria-label',t('下载 ','Download ')+format.toUpperCase())
          link.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>'
          link.download = id+'.'+format
          link.href = 'data:'+(format==='css'?'text/css':'application/json')+';charset=utf-8,'+encodeURIComponent(block.textContent)
          pane.append(link)
        }
        pane.append(block)
      }
      source.append(pane)
      button.onclick = () => {
        for (const tab of controls.children) {
          tab.setAttribute('aria-pressed',tab === button)
          document.getElementById(tab.getAttribute('aria-controls')).hidden = tab !== button
        }
        if (format === 'preview') renderToken(section.querySelector('[data-preview]') || tokens[0])
      }
    }
    section.append(source)
    return source
  }
}
