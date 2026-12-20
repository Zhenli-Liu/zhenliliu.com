// Keep native controls until the custom controls are ready.
(() => {
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
  const text = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en
  const icons = {
    play: '<path fill="currentColor" stroke="none" d="M7 4.5v15l12-7.5z"/>',
    pause: '<path stroke-width="3" d="M8 5v14M16 5v14"/>',
    replay: '<path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/>',
    audio: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q5 6 0 12"/>',
    muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
    expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
    contract: '<path d="M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6"/>'
  }
  function label(button, icon, title) {
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">' + icons[icon] + '</svg>'
    button.title = title
    button.setAttribute('aria-label', title)
  }
  // Some devices reserve volume adjustment for their hardware buttons.
  function supportsVolumeControl() {
    const probe = new Audio()
    try { probe.volume = 0.5 } catch { return false }
    return probe.volume === 0.5
  }
  const adjustableVolume = supportsVolumeControl()
  function setupSound(video, sound) {
    let lastVolume = video.volume || 1
    function toggleMute() {
      if (!video.volume) {
        video.volume = lastVolume
        video.muted = false
      } else video.muted = !video.muted
    }
    sound.onclick = toggleMute
    if (!adjustableVolume) return

    const group = document.createElement('div')
    group.className = 'film-volume'
    group.innerHTML = `
      <div class="film-level" hidden>
        <span aria-hidden="true"></span>
        <input type="range" min="0" max="100" step="1" aria-orientation="vertical">
      </div>`
    const panel = group.firstElementChild
    const slider = panel.querySelector('input')
    const value = panel.querySelector('span')
    sound.replaceWith(group)
    group.prepend(sound)

    let openOnTap = false
    group.onpointerenter = event => {
      if (event.pointerType === 'mouse') panel.hidden = false
    }
    group.onpointerleave = event => {
      if (event.pointerType === 'mouse' && !group.querySelector(':focus-visible, input:active')) panel.hidden = true
    }
    sound.onfocus = () => {
      if (sound.matches(':focus-visible')) panel.hidden = false
    }
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget)) panel.hidden = true
    })
    group.onkeydown = event => {
      if (event.key === 'Escape') {
        sound.focus({preventScroll: true})
        panel.hidden = true
      }
    }
    sound.onpointerdown = event => { openOnTap = event.pointerType !== 'mouse' && panel.hidden }
    sound.onclick = event => {
      if (openOnTap && event.detail) {
        sound.focus({preventScroll: true})
        panel.hidden = false
      } else toggleMute()
      openOnTap = false
    }
    slider.oninput = () => {
      video.volume = slider.valueAsNumber / 100
      video.muted = video.volume === 0
      sync()
    }
    function sync() {
      if (video.volume) lastVolume = video.volume
      slider.value = video.muted ? 0 : Math.round(video.volume * 100)
      value.textContent = slider.value + '%'
      slider.setAttribute('aria-label', text('Volume', '音量'))
      slider.setAttribute('aria-valuetext', value.textContent)
      slider.style.setProperty('--level', value.textContent)
    }
    return sync
  }
  function enhance(player) {
    const video = player.querySelector('video')
    const bar = document.createElement('div')
    bar.className = 'film-bar'
    bar.innerHTML = `
      <button type="button" class="film-toggle"></button>
      <div class="film-ruler">
        <div class="film-track" aria-hidden="true"></div>
        <input type="range" min="0" max="1" step="0.01" value="0">
      </div>
      <span class="film-time" aria-hidden="true"><span></span><span></span></span>
      <button type="button" class="film-sound"></button>
      <button type="button" class="film-full"></button>`
    const [play, sound, full] = bar.querySelectorAll('button')
    const seek = bar.querySelector('input')
    const [elapsed, total] = bar.querySelectorAll('.film-time span')
    const duration = () => Number.isFinite(video.duration) ? video.duration : Number(video.dataset.duration)
    let frame, idle, pendingSeek, localFile
    // The local static server ignores Range. Buffer short clips and opted-in
    // demos on first use in local previews. Deployed URLs stream natively.
    const source = video.currentSrc || video.src || Array.from(video.querySelectorAll('source'))
      .find(item => !item.media || matchMedia(item.media).matches)?.src
    const useLocalFile = ['127.0.0.1','localhost','[::1]'].includes(location.hostname)
      && source && new URL(source).origin === location.origin
      && (duration() <= 15 || video.hasAttribute('data-buffer-local'))
    function prepare() {
      if (!useLocalFile) return
      localFile ??= fetch(source).then(async response => {
        if (!response.ok) return
        video.src = URL.createObjectURL(await response.blob())
      }).catch(() => { /* Keep the original source available. */ })
      return localFile
    }
    function progress() {
      const time = pendingSeek ?? video.currentTime
      const length = duration()
      seek.max = length
      seek.value = time
      bar.style.setProperty('--played', 100 * time / length + '%')
      const stamp = clock(time) + ' / ' + clock(length)
      if (seek.getAttribute('aria-valuetext') !== stamp) {
        seek.setAttribute('aria-valuetext', stamp)
        elapsed.textContent = clock(time)
        total.textContent = ' / ' + clock(length)
      }
    }
    function animate() {
      progress()
      if (!video.paused) frame = requestAnimationFrame(animate)
    }
    function labels() {
      const silent = video.muted || video.volume === 0
      const expanded = document.fullscreenElement === player
      label(play, video.ended ? 'replay' : video.paused ? 'play' : 'pause',
        video.ended ? text('Replay','重播') : video.paused ? text('Play','播放') : text('Pause','暂停'))
      label(sound, silent ? 'muted' : 'audio', silent ? text('Unmute','取消静音') : text('Mute','静音'))
      syncVolume?.()
      label(full, expanded ? 'contract' : 'expand', expanded ? text('Exit full screen','退出全屏') : text('Full screen','全屏'))
      seek.setAttribute('aria-label', text('Video position','播放进度'))
      player.classList.toggle('film-ended',video.ended)
    }
    function reveal() {
      player.classList.remove('film-idle')
      clearTimeout(idle)
      if (!video.paused) idle = setTimeout(() => {
        if (!bar.matches(':hover') && !seek.matches(':active')) player.classList.add('film-idle')
      }, 1800)
    }
    async function toggle() {
      if (!video.paused) return video.pause()
      if (useLocalFile && !video.readyState) await prepare()
      video.play().catch(error => {
        if (error.name !== 'AbortError') nativeFallback()
      })
    }
    function nativeFallback() {
      cancelAnimationFrame(frame)
      video.controls = true
      video.onclick = null
      player.classList.remove('film-idle','film-ended')
      bar.remove()
    }
    play.onclick = toggle
    video.onclick = () => {
      if (player.classList.contains('film-idle') && matchMedia('(hover:none)').matches) reveal()
      else toggle()
    }
    const syncVolume = setupSound(video, sound)
    full.hidden = !(document.fullscreenEnabled || video.webkitEnterFullscreen)
    full.onclick = async () => {
      if (document.fullscreenElement === player) return document.exitFullscreen()
      if (document.fullscreenEnabled) {
        try { await player.requestFullscreen(); return } catch {}
      }
      if (video.webkitEnterFullscreen) {
        if (!video.readyState) await video.play()
        video.webkitEnterFullscreen()
      }
    }
    seek.oninput = async () => {
      const value = seek.valueAsNumber
      if (video.readyState) video.currentTime = value
      else {
        pendingSeek = value
        if (useLocalFile) await prepare()
        if (!video.readyState && video.networkState !== video.NETWORK_LOADING) video.load()
      }
      progress()
      reveal()
    }
    video.addEventListener('loadedmetadata', () => {
      if (pendingSeek != null) video.currentTime = pendingSeek
      pendingSeek = undefined
      progress()
    })
    video.addEventListener('play', () => {
      cancelAnimationFrame(frame)
      animate()
      labels()
      reveal()
    })
    // Give viewers the full control timeout after the first frame arrives.
    video.addEventListener('playing', reveal)
    video.addEventListener('pause', () => {
      cancelAnimationFrame(frame)
      progress()
      labels()
      reveal()
    })
    video.addEventListener('seeked', () => { progress(); labels() })
    video.addEventListener('ended', labels)
    video.addEventListener('volumechange', labels)
    video.addEventListener('error', nativeFallback)
    player.addEventListener('fullscreenchange', () => { labels(); reveal() })
    player.addEventListener('pointermove', reveal)
    player.addEventListener('pointerleave', event => {
      // Touch and pen can leave on release, before the button receives its click.
      if (event.pointerType !== 'mouse') return
      if (!video.paused && !seek.matches(':active')) player.classList.add('film-idle')
    })
    player.addEventListener('focusin', reveal)
    // Decorative reels may start in view. Keep a manual pause across scrolls.
    const playInView = video.hasAttribute('data-play-in-view')
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let resume = playInView && !motion.matches && !navigator.connection?.saveData
    const inView = () => !document.hidden && (visible || player.matches(':fullscreen') || video.webkitDisplayingFullscreen)
    async function syncPlayback() {
      if (!inView()) {
        if (playInView && !motion.matches && !video.paused) resume = true
        video.pause()
      } else if (resume) {
        if (useLocalFile && !video.readyState) await prepare()
        // The viewer may have left the example while the local file was loading.
        if (!resume || !inView()) return
        resume = false
        video.play().catch(() => { /* The play button remains available. */ })
      }
    }
    if (playInView) {
      video.loop = !motion.matches
      motion.addEventListener('change', () => {
        video.loop = !motion.matches
        if (motion.matches) { resume = false; video.pause() }
      })
    }
    document.addEventListener('visibilitychange', syncPlayback)
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && video.dataset.poster && !video.poster) video.poster = video.dataset.poster
      // Warm the selected clip only once the player is on screen.
      if (entry.isIntersecting && !useLocalFile && video.preload === 'none' &&
          video.querySelector('source[media]') && !navigator.connection?.saveData &&
          !/2g/.test(navigator.connection?.effectiveType)) {
        video.preload = 'metadata'
      }
      visible = entry.isIntersecting && (!playInView || entry.intersectionRatio >= .35)
      syncPlayback()
    }, {threshold: playInView ? [0, .35] : 0}).observe(player)
    new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
    if (!playInView) video.addEventListener('ended', () => { player.style.backgroundImage = 'url("' + video.poster + '")' })
    labels()
    progress()
    player.append(bar)
    video.controls = false
  }
  document.querySelectorAll('.film-player').forEach(enhance)
})()
