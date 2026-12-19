(() => {
  const journal = document.querySelector('.journal')
  // Switch the toolbar icons as the dark cover passes the header midpoint.
  const coverObserver = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('over-index', entry.isIntersecting)
  }, {rootMargin: '-32px 0px 0px'})
  coverObserver.observe(journal.querySelector('.journal-cover'))

  // The shared language switch scrolls to a chapter. Keep the current passage
  // in view when a reader is already partway through a long journal entry.
  const toggle = document.querySelector('.language-toggle')
  let readingPosition
  toggle.addEventListener('click', () => {
    const line = innerHeight * .35
    const passage = [...journal.querySelectorAll('.chapter > *, .case-introduction-copy > *')]
      .find(block => {
        const box = block.getBoundingClientRect()
        return box.top <= line && box.bottom >= line
      })
    readingPosition = passage && {passage, top:passage.getBoundingClientRect().top}
  }, true)
  toggle.addEventListener('click', () => {
    if (!readingPosition) return
    const {passage, top} = readingPosition
    requestAnimationFrame(() => {
      window.scrollBy({top: passage.getBoundingClientRect().top - top, behavior:'instant'})
    })
  })

  const reader = journal.querySelector('.j-reader')
  const frame = reader.querySelector('iframe')
  const lang = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'
  const close = () => reader.close()
  reader.querySelector('button').onclick = close
  reader.addEventListener('click', e => { if (e.target === reader) close() })
  reader.addEventListener('close', () => {
    // A new practice may already be open when the previous close event arrives.
    if (!reader.open) frame.removeAttribute('src')
  })
  frame.onload = () => {
    if (!reader.open) return
    const doc = frame.contentDocument
    doc?.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !doc.querySelector('dialog[open]')) close()
    })
  }
  for (const button of journal.querySelectorAll('[data-project]')) {
    button.onclick = () => {
      frame.src = 'assets/ninebot/practices.html?lang=' + lang() + '#' + button.dataset.project
      reader.showModal()
    }
  }

  function options(selector, onSelect) {
    const buttons = [...journal.querySelectorAll(selector + ' button')]
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      buttons.forEach(other => other.setAttribute('aria-pressed', String(button === other)))
      onSelect(index)
    }))
  }
  function showPane(selector, index) {
    journal.querySelectorAll(selector + ' [data-pane]').forEach((item, i) => {
      item.hidden = i !== index
    })
  }

  const plot = journal.querySelector('.j-plot')
  options('.j-map .j-steps', index => {
    plot.dataset.stage = index
    showPane('.j-map', index)
  })

  // The two rows have different orders. Compare form families, never score a preference.
  const picks = []
  journal.querySelectorAll('.j-forms').forEach((row, group) => {
    const buttons = row.querySelectorAll('button')
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      picks[group] = index
      buttons.forEach(other => other.setAttribute('aria-pressed', String(button === other)))
      const [headset, bike] = picks
      const family = [1, 2, 0][bike]
      if (headset == null || bike == null) showPane('.j-answer', group + 1)
      else showPane('.j-answer', headset === family ? headset + 3 : 6)
    }))
  })

  const plan = journal.querySelector('.j-plan')
  const lead = plan.querySelector('input')
  function schedule() {
    const days = lead.valueAsNumber
    plan.style.setProperty('--start', (4 - days) * 10 + '%')
    plan.classList.toggle('on-time', days >= 2)
    showPane('.j-plan', days)
  }
  lead.addEventListener('input', schedule)
  schedule()

  const library = journal.querySelector('.j-library')
  options('.j-library .j-steps', index => {
    const series = ['a', 'b'][index]
    library.classList.toggle('single-series', Boolean(series))
    library.querySelectorAll('[data-series]').forEach(item => {
      item.hidden = Boolean(series) && item.dataset.series !== series
    })
  })
  library.querySelectorAll('.j-layers button').forEach(button => {
    const row = document.getElementById(button.getAttribute('aria-controls'))
    button.addEventListener('click', () => {
      row.hidden = !row.hidden
      button.setAttribute('aria-pressed', String(!row.hidden))
    })
  })

  const eventName = journal.querySelector('#event-name')
  const date = journal.querySelector('#event-date')
  const posters = journal.querySelectorAll('.j-prints div')
  function typeset() {
    const title = eventName.value.trim() || eventName.defaultValue
    const [,month,day] = (date.value || date.defaultValue).split('-')
    for (const poster of posters) {
      poster.querySelector('b').textContent = title
      poster.querySelector('small').textContent = month + ' / ' + day + '  19:30'
    }
    fitPosters()
  }
  function fitPosters() {
    for (const poster of posters) {
      const title = poster.querySelector('b')
      title.style.fontSize = ''
      let size = parseFloat(getComputedStyle(title).fontSize)
      while (size > 10 && (title.offsetHeight + 6 + poster.lastElementChild.offsetHeight > poster.clientHeight - 2 * title.offsetTop || title.scrollWidth > title.clientWidth)) {
        title.style.fontSize = --size + 'px'
      }
    }
  }
  new ResizeObserver(fitPosters).observe(journal.querySelector('.j-prints'))
  eventName.addEventListener('input', typeset)
  date.addEventListener('input', typeset)
  journal.querySelector('#event-reset').onclick = () => {
    eventName.value = eventName.defaultValue
    date.value = date.defaultValue
    typeset()
    eventName.focus({preventScroll:true})
  }
  options('.j-route', index => showPane('.j-poster', index))
  typeset()
})()
