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
  const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
  const current = last
    ? sections.at(-1)
    : sections.filter((a) => $(a.hash).getBoundingClientRect().top < 145).at(-1)
  for (const a of sections) {
    if (a === current) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', highlight, { passive: true })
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
    sound.setAttribute('aria-pressed', !!ctx)
    sound.title = ctx ? '关闭湖畔音乐' : '播放湖畔音乐'
    sound.setAttribute('aria-label', sound.title)
  } catch {
    ctx = null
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
  root.classList.remove('entering')
  $('#showers').replaceChildren()
}
function startIntro() {
  if (calm.matches) return
  finishIntro()
  if (scrollY) window.scrollTo({ top: 0, behavior: 'instant' })
  for (let n = 0; n < 8; n++) {
    const star = document.createElement('i')
    star.style.cssText =
      '--left:' +
      (45 + ((n * 23) % 67)) +
      '%;--top:' +
      (((n * 7) % 28) - 8) +
      '%;--wait:' +
      (1200 + n * 55) +
      'ms;--length:' +
      (n % 3 === 0 ? 16 : 9) +
      'vw'
    $('#showers').append(star)
  }
  root.classList.add('entering')
  introTimer = setTimeout(finishIntro, 2900)
}
replay.hidden = calm.matches
replay.onclick = startIntro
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
      if (root.classList.contains('entering')) finishIntro()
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
if (root.classList.contains('at-gate')) {
  root.classList.remove('at-gate')
  if (scrollY <= 64) startIntro()
}
