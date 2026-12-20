// Shared pitches and bell partials from the brand film. All times are in seconds.
window.homeSound = (() => {
  if (window.silkPreview || !window.AudioContext) return
  const preview = document.currentScript?.hasAttribute('data-sound-preview')
  let context, pending, lastNote, lastTime = -Infinity
  const voices = new Set()
  const quiet = () => document.hidden ||
    [...document.querySelectorAll('video, audio')].some(m => !m.paused && !m.muted && m.volume > 0)

  // Never queue a blocked opening behind a later click.
  function ready() {
    if (!context) {
      try { context = new AudioContext({latencyHint:'interactive'}) }
      catch { return }
      context.onstatechange = () => {
        if (context.state === 'running' && pending) pending()
      }
    }
    if (context.state === 'suspended' || context.state === 'interrupted') {
      context.resume().catch(() => {})
    }
  }
  if (!preview) {
    // In the journal the reader chooses whether to wake the audio device.
    const trigger = document.currentScript?.dataset.soundTrigger
    const activation = trigger ? document.querySelector(trigger) : window
    for (const event of ['pointerdown','touchend','keydown','click']) {
      activation?.addEventListener(event, ready, {capture:true, passive:true})
    }
    function silence() {
      pending = null
      for (const cancel of voices) cancel()
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) silence() })
    window.addEventListener('pagehide', silence)
    document.addEventListener('playing', () => { if (quiet()) silence() }, true)
  }

  // The guide renders the same score offline for both its waveform and its play button.
  function schedule(score, context, bus) {
    const now = context.currentTime
    let end = 0
    function tone(at, midi, volume, decay, ratio = 1, attack = .004, rise = 0) {
      const osc = context.createOscillator()
      const gain = context.createGain()
      const t = now + at, length = attack + decay * 6
      const pitch = 440 * 2 ** ((midi - 69) / 12) * ratio
      osc.frequency.setValueAtTime(pitch, t)
      if (rise) osc.frequency.exponentialRampToValueAtTime(pitch * 2 ** (rise / 12), t + decay)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(volume, t + attack)
      gain.gain.setTargetAtTime(0, t + attack, decay)
      osc.connect(gain).connect(bus)
      osc.start(t)
      osc.stop(t + length)
      end = Math.max(end, at + length)
    }
    function glass(at, midi, level, decay) {
      tone(at, midi, level, decay)
      tone(at, midi, level * .2, decay * .68, 2.004)
      tone(at, midi, level * .075, decay * .42, 4.013)
      tone(at, midi, level * .09, .035, 6.78, .002)
    }
    score(tone, glass)
    return end
  }

  async function renderPreview(score) {
    const rate = 44100
    const offline = new OfflineAudioContext(1, rate * 4, rate)
    const duration = schedule(score, offline, offline.destination)
    return {buffer: await offline.startRendering(), duration}
  }

  function play(score, intro = false) {
    if (preview) return renderPreview(score)
    if (quiet()) return
    const requested = performance.now()
    if (intro) ready()
    if (!context) return
    let bus, timer
    function cancel() {
      if (pending === start) pending = null
      if (!voices.delete(cancel)) return
      clearTimeout(timer)
      bus.gain.setTargetAtTime(0, context.currentTime, .009)
      setTimeout(() => bus.disconnect(), 60)
    }
    function start() {
      pending = null
      // A cold audio device can take longer to wake on the first tap.
      if (performance.now() - requested > (intro ? 150 : 450) || quiet()) return
      bus = context.createGain()
      bus.connect(context.destination)
      const end = schedule(score, context, bus)
      voices.add(cancel)
      timer = setTimeout(cancel, end * 1000 + 60)
    }
    if (context.state === 'running') start()
    else pending = start
    return cancel
  }

  return {
    intro: () => play((tone, glass) => {
      glass(.035, 65, .115, .38)
      glass(.695, 72, .078, .34)
      // A softly detuned Fmaj9 blooms with the halo.
      for (const n of [41, 53, 60, 64, 69]) {
        tone(.26, n, .013, .32, .99855, .91)
        tone(.26, n, .013, .32, 1.00145, .91)
      }
      ;[76,79,84].forEach((n,i) => glass(1.54 + i * .30, n, .052 - i * .009, .17))
      for (let i = 0; i < 5; i++) tone(1.54 + i * .108, 79, .024, .017, 1, .001, -4)
      tone(2.85, 41, .095, .067, 1, .006, -1)
      glass(2.91, 65, .053, .058)
    }, true),
    open: () => play((tone, glass) => {
      tone(0, 53, .077, .15, 1, .016)
      glass(.045, 65, .073, .18)
      glass(.155, 72, .046, .14)
      tone(.09, 76, .024, .13, 1, .19)
    }),
    close: () => play((tone, glass) => {
      glass(0, 65, .04, .08)
      tone(.075, 53, .066, .11, 1, .012)
    }),
    turn: () => play(tone => {
      tone(0, 78, .042, .017, 1, .001, -5)
      tone(.009, 53, .055, .034, 1, .002, -2)
    }),
    note(index, accent = false) {
      if (context?.state === 'running') {
        const now = performance.now()
        if (now - lastTime < (lastNote === index ? 240 : 65)) return
        lastNote = index
        lastTime = now
      }
      return play((tone, glass) => {
        const n = [53, 60, 67, 62, 69][index]
        const v = accent ? .1 : .069
        tone(0, n, v * .56, .023, 2.7, .002, -5)
        glass(0, n, v, [.084, .14, .105, .17, .113][index])
        if (index === 1) glass(.035, 72, v * .34, .10)
        if (index === 2) tone(.05, 67, v * .42, .108, 1, .012, 2)
        if (index === 3) tone(.01, 53, v * .6, .14, 1, .04)
        if (index === 4) glass(.068, 72, v * .55, .09)
      })
    }
  }
})()
