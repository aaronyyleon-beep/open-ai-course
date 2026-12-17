(() => {
  const get = id => document.getElementById(id)
  const video = get('lesson-video')
  const lesson = document.body.dataset.ep
  const rows = [...document.querySelectorAll('.transcript-row')]
  // A local VTT and its HTML document can have different opaque origins.
  // Reuse the canonical cues already in the transcript when opened from disk.
  if (location.protocol === 'file:' && typeof VTTCue === 'function' && rows.every(row => row.dataset.end)) {
    video.querySelector('track')?.remove()
    const subtitles = video.addTextTrack('subtitles', '简体中文', 'zh')
    subtitles.mode = 'hidden'
    for (const row of rows) {
      subtitles.addCue(new VTTCue(Number(row.dataset.t), Number(row.dataset.end), row.lastElementChild.textContent))
    }
    subtitles.mode = 'disabled'
  }
  const key = 'aaron_ai_course_done'
  let done = new Set()
  try { done = new Set(JSON.parse(localStorage.getItem(key) || '[]')) } catch {}
  const current = () => rows.findLast(row => Number(row.dataset.t) <= video.currentTime + .01) || rows[0]
  function jump(time) {
    video.currentTime = Number(time)
    video.play().catch(() => { get('notice').textContent = '请按播放器上的播放键继续。' })
  }
  let previous
  video.addEventListener('timeupdate', () => {
    const row = current()
    if (previous === row) return
    if (previous) { previous.classList.remove('active'); previous.removeAttribute('aria-current') }
    previous = row
    row.classList.add('active')
    row.setAttribute('aria-current','true')
    const list = get('transcript-list')
    if (!list.matches(':focus-within, :hover')) {
      const offset = row.offsetTop - list.scrollTop
      if (offset < 0 || offset > list.clientHeight-row.offsetHeight) list.scrollTop = row.offsetTop - 50
    }
  })
  const doneButton = get('btn-mark-done')
  function mark(value, save=true) {
    if (value) done.add(lesson)
    else done.delete(lesson)
    doneButton.textContent = value ? '✓ 已学完 · 撤销' : '✓ 标记已学完'
    doneButton.setAttribute('aria-pressed',String(value))
    if (save) {
      try { localStorage.setItem(key, JSON.stringify([...done])) }
      catch { get('notice').textContent = '浏览器停用了本地存储，学习进度仅在当前页面有效。' }
    }
  }
  mark(done.has(lesson),false)
  doneButton.onclick = () => mark(!done.has(lesson))
  video.addEventListener('ended', () => mark(true))
  get('speed-select').onchange = e => { video.playbackRate = Number(e.target.value) }
  get('btn-replay-line').onclick = () => jump(current().dataset.t)
  for (const node of document.querySelectorAll('[data-t]')) {
    node.onclick = () => {
      jump(node.dataset.t)
      if (node.classList.contains('transcript-row')) video.scrollIntoView({block:'center'})
    }
  }
  get('copy').onclick = async () => {
    const block = get('prompt')
    try {
      await navigator.clipboard.writeText(block.textContent.trim())
      get('copy').textContent = '已复制'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(block)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      get('copy').textContent = '已选中，请复制'
    }
  }
  const header = get('site-header')
  window.addEventListener('scroll', () => header.classList.toggle('scrolled',scrollY>10), {passive:true})
})()
