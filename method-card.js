// The card and its clipboard template share the same method, in reading order.
class MethodCard extends HTMLElement {
  set method({number, title, question, materials, steps, output, caution, example}) {
    const en = this.closest('[lang]')?.lang.startsWith('en')
    const t = (zh, english) => en ? english : zh
    const fields = {
      materials: t('所需材料', 'Materials'),
      steps: t('操作步骤', 'Steps'),
      output: t('预期输出', 'Deliverable'),
      caution: t('判断边界', 'Limits')
    }
    const copy = t('复制 AI 提示词', 'Copy AI prompt')
    const heading = text => ({kind:'heading', text})
    const instructions = steps.map((s,i) => (i+1) + '. ' + s)
    const procedure = [...instructions, '', heading(fields.output), output]
    const prompt = [
      heading(title), question, '',
      t('请将以下方法用于我提供的材料，逐项注明判断依据。缺少的信息请列为待补充。', 'Apply this method to my materials. Cite the evidence for each judgment and list any missing information.'),
      '', heading(fields.materials),
      ...materials.map(m => ({kind:'input', text:m + t('：[填写或附上文件]', ': [add details or attach a file]')})),
      '', heading(fields.steps), ...procedure, '', heading(fields.caution), caution
    ]
    const limits = [caution]
    if (example) limits.push('', heading(t('改写示例','Example revision')),
      {kind:'remove',text:example[0]}, {kind:'add',text:example[1]})

    this.setAttribute('role', 'group')
    this.setAttribute('aria-label', title)
    this.innerHTML = `
      <div class="mc-id">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 10C-2 10-2 0 5 0q5 0 5 10C10-2 20-2 20 5q0 5-10 5c12 0 12 10 5 10q-5 0-5-10c0 12-10 12-10 5q0-5 10-5"/>
        </svg>
        ${t('研究方法','Research method')} <span></span>
      </div>
      <div class="mc-title" role="heading" aria-level="3"></div>
      <div class="mc-question"></div>
      <div class="mc-inputs"><strong>${fields.materials}</strong><span></span></div>
      <div class="mc-actions" data-accordion>
        <details ${this.hasAttribute('expanded') ? 'open' : ''}>
          <summary><svg class="expand-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 8h12M8 2v12"/></svg>
            <span class="mc-more">${t('查看方法','View method')}</span><span class="mc-less">${t('收起方法','Collapse')}</span>
          </summary>
          <div class="detail"><ds-copy-panel></ds-copy-panel></div>
        </details>
        <button type="button" class="mc-copy">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6"><rect x="7" y="7" width="11" height="11" rx="2"/><path d="M4 13a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2"/></svg>
          <svg class="mc-check" aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 10 5 5 9-10"/></svg>
          <span aria-live="polite">${copy}</span>
        </button>
      </div>`
    const find = query => this.querySelector(query)
    find('.mc-id span').textContent = number
    find('.mc-title').textContent = title
    find('.mc-question').textContent = question
    find('.mc-inputs span').textContent = materials.join(' · ')
    const panel = find('ds-copy-panel')
    panel.setAttribute('aria-label', title)
    panel.views = [
      {label:t('方法步骤','Steps'),lines:procedure},
      {label:t('AI 提示词','AI prompt'),lines:prompt},
      {label:fields.caution,lines:limits}
    ]
    const button = find('.mc-copy')
    button.setAttribute('aria-label', copy + ' · ' + title)
    CopyPanel.bindCopy(button, () => prompt.map(line => line.text ?? line).join('\n'), this)
  }
}
customElements.define('ds-method-card', MethodCard)
