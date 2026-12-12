const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const rows = all('#archive li')
const filters = all('[data-filter]')
const query = $('#query')
let mode = 'all'

function filter(next = mode) {
  mode = next
  const text = query.value.trim().toLowerCase()
  filters.forEach((el) => el.setAttribute('aria-pressed', el.dataset.filter === mode))
  let count = 0
  for (const row of rows) {
    const web =
      row.dataset.kind === 'own' && row.dataset.name !== 'clickyotter.github.io' && row.querySelector('.demo')
    const matches = mode === 'all' || mode === row.dataset.kind || (mode === 'web' && web)
    row.hidden = !matches || !row.textContent.toLowerCase().includes(text)
    if (!row.hidden) count++
  }
  $('output').textContent = count + ' / ' + rows.length
  highlight()
  $('#empty').hidden = count > 0
}
filters.forEach((btn) => (btn.onclick = () => filter(btn.dataset.filter)))
query.oninput = () => filter()
$('#empty button').onclick = () => {
  query.value = ''
  filter('all')
  query.focus()
}
window.addEventListener('pageshow', () => filter())
const demos = all('[data-kind="own"] .demo').filter((link) => link.getAttribute('href') !== '#top')
let previous
$('#random').onclick = () => {
  const choices = demos.filter((a) => a !== previous)
  previous = choices[Math.floor(Math.random() * choices.length)]
  previous.click()
}
const menu = $('#menu'),
  nav = $('nav')
function toggleMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
const sections = all('nav a')
function highlight() {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  $('.progress').hidden = scrollY < 1
  $('.progress i').style.width = Math.max(0, Math.min(100, (scrollY / Math.max(1, distance)) * 100)) + '%'
  const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
  const current = last
    ? sections.at(-1)
    : sections.filter((a) => $(a.hash).getBoundingClientRect().top < 145).at(-1)
  for (const a of sections) {
    if (a === current) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
}
let scrollFrame
function queueHighlight() {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = null
    highlight()
  })
}
window.addEventListener('scroll', queueHighlight, { passive: true })
window.addEventListener('resize', queueHighlight)
highlight()

// Small fixed population, animated only by CSS. Stop when the scene is off screen.
const effects = $('#effects')
function light(type, x, y, period, delay) {
  const point = document.createElement('i')
  point.className = type
  point.style.cssText =
    '--x:' +
    x +
    '%;--y:' +
    y +
    '%;--d:' +
    period +
    's;--delay:-' +
    delay +
    's;--w:' +
    (6 + Math.random() * 25) +
    'px'
  effects.append(point)
}
for (let n = 0; n < 34; n++)
  light(
    n % 4 ? 'spark' : 'spark big',
    Math.random() * 90,
    Math.random() * 32,
    2 + Math.random() * 4,
    Math.random() * 6,
  )
for (let n = 0; n < 14; n++)
  light('glint', 40 + Math.random() * 20, 68 + Math.random() * 20, 2 + Math.random() * 3, n / 3)
light('trail', 55, 4, 9, 6)
light('trail', 80, 9, 14, 4)
new IntersectionObserver(([entry]) => {
  effects.hidden = !entry.isIntersecting
}).observe($('.hero'))

// Original eight-bar loop. Schedule notes on the audio clock only after a gesture.
const sound = $('#sound')
const chords = [
  [50, 57, 61, 66],
  [45, 52, 59, 64],
  [47, 54, 57, 62],
  [43, 50, 57, 59],
  [50, 57, 61, 66],
  [49, 56, 59, 64],
  [47, 54, 57, 62],
  [43, 50, 57, 62],
]
const melody = [78, 76, 73, 69, 71, 73, 74, 69, 66, 69, 73, 76, 78, 81, 76, 73]
let ctx, timer, step, nextTime
function note(midi, at, level, length) {
  const oscillator = ctx.createOscillator(),
    gain = ctx.createGain()
  oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12)
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(level, at + 0.04)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(at)
  oscillator.stop(at + length + 0.02)
}
function schedule() {
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05
  while (nextTime < ctx.currentTime + 0.35) {
    const bar = Math.floor(step / 8) % 8,
      beat = step % 8
    note(chords[bar][[0, 1, 2, 3, 1, 2, 3, 2][beat]], nextTime, beat === 0 ? 0.055 : 0.033, 1.7)
    if (beat === 0 || beat === 5) note(melody[bar * 2 + Number(beat === 5)], nextTime, 0.032, 2.4)
    step++
    nextTime += 0.36
  }
}
sound.onclick = async () => {
  sound.disabled = true
  try {
    if (ctx) {
      clearInterval(timer)
      await ctx.close()
      ctx = null
    } else {
      ctx = new AudioContext()
      await ctx.resume()
      step = 0
      nextTime = ctx.currentTime + 0.05
      schedule()
      timer = setInterval(schedule, 140)
    }
    document.body.classList.toggle('listening', !!ctx)
    sound.setAttribute('aria-pressed', !!ctx)
    sound.title = ctx ? '关闭湖畔音乐' : '播放湖畔音乐'
    sound.setAttribute('aria-label', sound.title)
  } catch {
    ctx = null
    document.body.classList.remove('listening')
    sound.title = '当前浏览器无法播放音乐'
    sound.setAttribute('aria-label', sound.title)
  } finally {
    sound.disabled = false
  }
}

// A deep link or a history traversal should never interrupt reading.
const replay = $('#replay')
const gate = $('#gate')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.documentElement
let introTimer
function finishIntro() {
  clearTimeout(introTimer)
  root.classList.remove('entering', 'replaying', 'at-gate')
}
function startIntro() {
  if (calm.matches) return
  finishIntro()
  if (scrollY) window.scrollTo({ top: 0, behavior: 'instant' })
  root.classList.add('entering')
  introTimer = setTimeout(finishIntro, 3400)
}
replay.hidden = calm.matches
replay.onclick = () => {
  if (calm.matches) return
  finishIntro()
  root.classList.add('at-gate', 'replaying')
  introTimer = setTimeout(startIntro, 265)
}
calm.addEventListener('change', () => {
  finishIntro()
  replay.hidden = calm.matches
})
gate.addEventListener('click', finishIntro)
gate.addEventListener('animationend', (e) => {
  if (e.animationName === 'exit-gate') finishIntro()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'Tab') finishIntro()
})
// Browser scroll restoration can fire scroll events without any user input.
for (const event of ['wheel', 'touchmove']) {
  window.addEventListener(
    event,
    () => {
      if (root.classList.contains('entering') || root.classList.contains('replaying')) finishIntro()
    },
    { passive: true },
  )
}
window.addEventListener(
  'scroll',
  () => {
    if (scrollY > 64 && root.classList.contains('entering')) finishIntro()
  },
  { passive: true },
)
window.addEventListener('pagehide', finishIntro)
clearTimeout(window.gateFallback)
if (root.classList.contains('at-gate')) {
  root.classList.remove('at-gate')
  if (scrollY <= 64) startIntro()
}

// Animate artwork, never the reading position. No per-frame work while idle.
const hero = $('.hero')
const orbit = $('.light-trail')
function syncOrbit() {
  if (calm.matches || document.hidden || !$('.feature').classList.contains('in-view'))
    orbit.pauseAnimations?.()
  else orbit.unpauseAnimations?.()
}
syncOrbit()
document.addEventListener('visibilitychange', syncOrbit)
calm.addEventListener('change', syncOrbit)
const sky = $('#stardust')
const precise = matchMedia('(hover: hover) and (pointer: fine)')
const art = all('.feature, .newWork, .cards article')
const revealTargets = all('.newWork, .cards article, #archive .sectionTop, #archive .controls, .about')
const unseen = new Set(revealTargets.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.95))
if ('IntersectionObserver' in window) {
  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target
        el.classList.toggle('in-view', entry.isIntersecting)
        if (el.matches('.feature')) syncOrbit()
        if (entry.isIntersecting && unseen.delete(el) && !calm.matches && !el.closest(':target')) {
          const index = Array.from(el.parentElement.children).indexOf(el)
          const delay = el.matches('.cards article, .newWork') && innerWidth > 760 ? 85 * index : 0
          el.style.setProperty('--lag', delay + 'ms')
          el.classList.add('discovered')
          // Release the entrance styles so keyboard focus cannot restart them.
          setTimeout(() => el.classList.remove('discovered'), 1300)
        }
      }
    },
    { threshold: 0 },
  )
  for (const el of new Set([hero, $('.feature'), $('#about'), ...revealTargets])) watch.observe(el)
}

function refreshResults() {
  if (calm.matches) return
  const visible = rows.filter((row) => !row.hidden).slice(0, 6)
  visible.forEach((el, index) => {
    el.getAnimations()
      .filter((a) => a.id === 'result')
      .forEach((a) => a.cancel())
    el.animate(
      [
        { opacity: 0.52, translate: '0 5px' },
        { opacity: 1, translate: '0 0' },
      ],
      {
        id: 'result',
        duration: 260,
        delay: index * 31,
        easing: 'ease-out',
        fill: 'backwards',
      },
    )
  })
}
for (const btn of filters) btn.addEventListener('click', refreshResults)
$('#empty button').addEventListener('click', refreshResults)
for (const el of art) {
  let frame = 0
  el.addEventListener('pointermove', (e) => {
    if (!precise.matches || calm.matches || e.pointerType !== 'mouse' || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const b = el.getBoundingClientRect(),
        x = e.clientX - b.left,
        y = e.clientY - b.top
      const dx = x / b.width - 0.5,
        dy = y / b.height - 0.5
      el.style.setProperty('--mx', Math.round(x) + 'px')
      el.style.setProperty('--my', Math.round(y) + 'px')
      el.style.setProperty('--rx', (-dy * 4).toFixed(2) + 'deg')
      el.style.setProperty('--ry', (dx * 5).toFixed(2) + 'deg')
      el.style.setProperty('--px', (-dx * 12).toFixed(2) + 'px')
      el.style.setProperty('--py', (-dy * 7).toFixed(2) + 'px')
    })
  })
  el.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame)
    frame = 0
    for (const p of ['--rx', '--ry', '--px', '--py']) el.style.removeProperty(p)
  })
}
// Each spark removes itself. Keep a hard upper bound even on a fast pointer.
function sparkAt(x, y, dx, dy, water = false, delay = 0) {
  if (sky.childElementCount >= 20) return
  const el = document.createElement('i')
  el.className = water ? 'wake' : 'mote'
  el.style.setProperty('--sx', x + 'px')
  el.style.setProperty('--sy', y + 'px')
  sky.append(el)
  const a = el.animate(
    [
      { opacity: 0, transform: 'scale(.12)' },
      { opacity: 0.9, offset: 0.16 },
      { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (water ? 1.55 : 0.45) + ')' },
    ],
    { duration: water ? 1120 : 760, delay, easing: 'ease-out', fill: 'both' },
  )
  a.onfinish = a.oncancel = () => el.remove()
}
let lastSpark = 0
hero.addEventListener('pointermove', (e) => {
  if (
    calm.matches ||
    !precise.matches ||
    e.pointerType !== 'mouse' ||
    e.timeStamp - lastSpark < 74 ||
    e.target.closest('a,button')
  )
    return
  const b = hero.getBoundingClientRect()
  if (e.clientX < b.width * 0.43 && e.clientY - b.top > b.height * 0.18) return
  lastSpark = e.timeStamp
  sparkAt(e.clientX - b.left, e.clientY - b.top, Math.random() * 15 - 7, 10 + Math.random() * 14)
})
hero.addEventListener('click', (e) => {
  if (calm.matches || e.target.closest('a,button')) return
  const b = $('.scene').getBoundingClientRect(),
    y = e.clientY - hero.getBoundingClientRect().top
  if (e.clientY > b.top + b.height * 0.61 && e.clientX < innerWidth * 0.64) {
    sparkAt(e.clientX, y, 0, 3, true)
    sparkAt(e.clientX, y, 0, 4, true, 160)
  } else {
    for (let i = 0; i < 7; i++) {
      const a = (2 * Math.PI * i) / 7
      sparkAt(e.clientX, y, Math.cos(a) * 42, Math.sin(a) * 42)
    }
  }
})
calm.addEventListener('change', () => sky.replaceChildren())
