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

  // One simulated sample. Each headset row and each bike column totals ten.
  const examples = [
    { counts:[1,3,6], zh:'圆润的曲线', en:'soft curves' },
    { counts:[7,1,2], zh:'分明的折角', en:'sharp angles' },
    { counts:[2,6,2], zh:'纤细的线条', en:'slender lines' }
  ]
  const picks = []
  let firstGroup
  const choices = journal.querySelectorAll('.j-forms')
  const comparison = journal.querySelector('.j-comparison')
  const rows = comparison.querySelectorAll('.j-count')
  function bilingual(node, zh, en) {
    node.dataset.zh = zh
    node.dataset.en = en
    node.textContent = node.dataset[lang()]
  }
  function compareChoices() {
    const [headset, bike] = picks
    const bikeFirst = firstGroup === 1
    const counts = bikeFirst ? examples.map(item => item.counts[bike]) : examples[headset].counts
    const selected = bikeFirst ? headset : bike
    const most = counts.indexOf(Math.max(...counts))
    const feature = examples[bikeFirst ? most : headset]
    const images = choices[1 - firstGroup].querySelectorAll('img')
    const label = 'ABC'[headset]
    const same = counts[selected]
    bilingual(comparison.querySelector('[data-question]'),
      bikeFirst ? `选 ${bike + 1} 号车的人更喜欢哪款耳机？` : `选耳机 ${label} 的人会选哪辆车？`,
      bikeFirst ? `Which headphones did people who chose bike ${bike + 1} prefer?` : `Which bike did people who chose ${label} pick?`)
    rows.forEach((row, i) => {
      const count = counts[i]
      row.querySelector('img').src = images[i].getAttribute('src')
      bilingual(row.querySelector('img + span'),
        bikeFirst ? `耳机 ${'ABC'[i]}` : `${i + 1} 号车`,
        bikeFirst ? 'ABC'[i] : `Bike ${i + 1}`)
      row.classList.toggle('is-pick', i === selected)
      row.style.setProperty('--share', count * 10 + '%')
      bilingual(row.querySelector('[data-count]'), count + ' 人', String(count))
    })
    const zhPick = bikeFirst ? `耳机 ${label}` : `${bike + 1} 号车`
    const enPick = bikeFirst ? `headphones ${label}` : `bike ${bike + 1}`
    const zh = `10 人里，${same} 人和你一样选了${bikeFirst ? '' : ' '}${zhPick}。`
    const en = `${same} out of 10 picked ${enPick}, just like you. `
    const match = most === selected
    bilingual(comparison.querySelector('.j-observation'),
      zh + (match
        ? `耳机和车架都有${feature.zh}。你挑它们时，也留意到了这一点吗？`
        : bikeFirst
          ? `更多人选了耳机 ${'ABC'[most]}，它和车架都有${feature.zh}。耳机 ${label} 的哪个细节打动了你？`
          : `更多人选了 ${most + 1} 号车，它和耳机都有${feature.zh}。你看中的是 ${bike + 1} 号车的哪个细节？`),
      en + (match
        ? `The headphones and frame share the same ${feature.en}. Did that catch your eye too?`
        : bikeFirst
          ? `Most picked headphones ${'ABC'[most]}, which share the ${feature.en} of the frame. What drew you to ${enPick}?`
          : `Most chose bike ${most + 1}, which shares the ${feature.en} of the headphones. What drew you to ${enPick}?`))
    comparison.hidden = false
    comparison.open = true
  }
  comparison.querySelector('.j-reverse').addEventListener('click', () => {
    firstGroup = 1 - firstGroup
    compareChoices()
  })
  choices.forEach((row, group) => {
    const buttons = row.querySelectorAll('button')
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      firstGroup ??= group
      picks[group] = index
      buttons.forEach(other => other.setAttribute('aria-pressed', String(button === other)))
      const [headset, bike] = picks
      const complete = headset != null && bike != null
      journal.querySelector('.j-answer').hidden = complete
      if (complete) compareChoices()
      else showPane('.j-answer', group + 1)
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
