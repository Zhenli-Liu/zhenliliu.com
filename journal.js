(() => {
  const journal = document.querySelector('.journal')
  // Switch the toolbar icons as the dark cover passes the header midpoint.
  const coverObserver = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('over-index', entry.isIntersecting)
  }, {rootMargin: '-32px 0px 0px'})
  coverObserver.observe(journal.querySelector('.journal-cover'))

  const reader = journal.querySelector('.j-reader')
  const frame = reader.querySelector('iframe')
  const lang = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'
  const close = () => reader.close()
  reader.querySelector('button').onclick = close
  reader.addEventListener('click', e => { if (e.target === reader) close() })
  reader.addEventListener('close', () => frame.removeAttribute('src'))
  frame.onload = () => {
    if (!reader.open) return
    const doc = frame.contentDocument
    doc?.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !doc.querySelector('dialog[open]')) close()
    })
  }
  for (const button of journal.querySelectorAll('[data-project]')) {
    button.onclick = () => {
      frame.src = 'assets/ninebot/reader.html?lang=' + lang() + '#' + button.dataset.project
      reader.showModal()
    }
  }

  function select(buttons,panes,offset=0) {
    buttons.forEach((button,i) => button.onclick = () => {
      buttons.forEach(other => other.setAttribute('aria-pressed', String(button===other)))
      panes.forEach((pane,k) => pane.hidden = k!==i+offset)
    })
  }
  select(journal.querySelectorAll('.j-forms button'),journal.querySelectorAll('.j-answer p'),1)
  journal.querySelectorAll('[data-switch]').forEach(box => {
    select(box.querySelectorAll('.j-steps button'),box.querySelectorAll('[data-pane]'))
  })

  const name = journal.querySelector('#event-name')
  const prints = journal.querySelector('.j-prints')
  function typeset() {
    const title = name.value.trim() || name.defaultValue
    prints.classList.toggle('long',[...title].reduce((n,c)=>n+(c.charCodeAt(0)>255?2:1),0)>10)
    for(const b of prints.querySelectorAll('b')) b.textContent=title
  }
  name.oninput = typeset
  journal.querySelector('#event-reset').onclick = () => {
    name.value = name.defaultValue
    typeset()
    name.focus({preventScroll:true})
  }
})()
