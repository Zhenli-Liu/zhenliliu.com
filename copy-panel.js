// Each view uses the same plain text for display, copying and manual selection.
class CopyPanel extends HTMLElement {
  static serial = 0

  static bindCopy(button, read, host) {
    const en = host.closest('[lang]')?.lang.startsWith('en')
    const status = button.querySelector('[aria-live]')
    const resetLabel = status.textContent
    let timer
    const reset = () => {
      clearTimeout(timer)
      button.removeAttribute('data-copied')
      status.textContent = resetLabel
      host.querySelector(':scope > textarea')?.remove()
    }
    button.onclick = async () => {
      reset()
      const text = read()
      try {
        await navigator.clipboard.writeText(text)
        if (read() !== text) return
        status.textContent = en ? 'Copied' : '已复制'
        button.setAttribute('data-copied', '')
        timer = setTimeout(reset, 2000)
      } catch {
        if (read() !== text) return
        const field = document.createElement('textarea')
        field.readOnly = true
        field.value = text
        field.rows = 6
        field.setAttribute('aria-label', button.getAttribute('aria-label'))
        host.append(field)
        field.focus()
        field.select()
        status.textContent = en ? 'Copy manually' : '请手动复制'
        field.onblur = reset
      }
    }
    return reset
  }

  set views(views) {
    const en = this.closest('[lang]')?.lang.startsWith('en')
    const prefix = 'copy-panel-' + ++CopyPanel.serial
    this.innerHTML = `
      <div role="tablist"></div>
      <div class="code-box">
        <button type="button"><span aria-live="polite"></span></button>
      </div>`
    const list = this.firstElementChild
    const box = this.lastElementChild
    const copy = box.querySelector('button')
    list.setAttribute('aria-label', this.getAttribute('aria-label') || (en ? 'Views' : '切换视图'))
    const panels = views.map(({label,lines}, i) => {
      const tab = document.createElement('button')
      tab.type = 'button'
      tab.textContent = label
      tab.id = prefix + '-tab-' + i
      tab.setAttribute('role','tab')
      const panel = document.createElement('div')
      panel.id = prefix + '-view-' + i
      panel.setAttribute('role','tabpanel')
      panel.tabIndex = 0
      panel.setAttribute('aria-labelledby',tab.id)
      tab.setAttribute('aria-controls',panel.id)
      for (const [index,line] of lines.entries()) {
        if (index) panel.append('\n')
        const {kind,text} = typeof line === 'string' ? {text:line} : line
        const item = document.createElement(kind === 'remove' ? 'del' : kind === 'add' ? 'ins' : 'span')
        if (kind === 'heading') item.className = 'syntax-selector'
        if (kind === 'input') item.className = 'syntax-token'
        item.textContent = (kind === 'remove' ? '−  ' : kind === 'add' ? '+  ' : '') + text
        panel.append(item)
      }
      list.append(tab)
      box.insertBefore(panel,copy)
      tab.onclick = () => select(i)
      tab.onkeydown = event => {
        const next = {ArrowRight:(i+1)%views.length, ArrowLeft:(i+views.length-1)%views.length, Home:0, End:views.length-1}[event.key]
        if (next == null) return
        event.preventDefault()
        select(next)
        list.children[next].focus()
      }
      return panel
    })
    let current
    const reset = CopyPanel.bindCopy(copy, () => panels[current].textContent, this)
    const select = index => {
      if (current === index) return
      reset()
      current = index
      panels.forEach((panel,i) => {
        list.children[i].setAttribute('aria-selected',i === index)
        list.children[i].tabIndex = i === index ? 0 : -1
        panel.hidden = i !== index
      })
      panels[index].scrollTop = 0
      const action = (en ? 'Copy ' : '复制') + views[index].label
      copy.title = action
      copy.setAttribute('aria-label', action)
    }
    select(Math.max(0,views.findIndex(view => view.selected)))
  }
}
customElements.define('ds-copy-panel', CopyPanel)
