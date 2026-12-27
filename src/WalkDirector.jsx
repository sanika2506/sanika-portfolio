import { useLayoutEffect, useRef } from 'react'
import { drawWalk } from './draw-walk'
import { clamp, mix } from './gait'
import { ENTRY_MS, entryPose, flightAt, planFlight } from './journey'
import { Sprite } from './Character'

function rect(selector) {
  const { left, width, top, bottom, height } = document.querySelector(selector).getBoundingClientRect()
  return { left, width, height, top: top + scrollY, bottom: bottom + scrollY }
}

function measure() {
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const home = rect('.hero-portrait')
  const stage = rect('.character-stage')
  const phone = width <= 760
  const hero = rect('.hero')
  hero.stage = stage.top + stage.height * .53
  hero.text = rect('.hero-intro').top
  const street = rect('.street')
  street.size = street.height * .68
  const end = street.bottom - height
  const plan = planFlight({
    width, height, hero, street, end,
    about: rect('.about-grid'), skills: rect('.skill-info'),
    work: rect('.projects .wrap'), footer: rect('.contact'),
  })
  return {
    plan, width, home,
    eyes: { x: home.left + home.width * .548, y: home.top + home.width * .25 },
    entry: {
      width, height: Math.min(stage.height * .74, width * (phone ? .72 : .41), 660),
      bottom: stage.top + stage.height * (phone ? .97 : .88),
    },
  }
}

const transform = (x, y, scale, tilt = 0) =>
  'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + tilt + 'deg) scale(' + scale + ')'

function startDirector(root, intro, done) {
  const canvas = root.querySelector('canvas')
  const line = root.querySelector('path')
  const markers = root.querySelector('.landmarks')
  const figure = root.querySelector('.flyer')
  const chair = root.querySelector('.chair')
  const host = document.querySelector('.hero-portrait')
  const actor = host.querySelector('.actor')
  const bubble = document.querySelector('.bubble-wrap')
  let layout, frame, dirty = true, destroyed = false
  let scroll = scrollY, previous = performance.now(), startTime = 0

  const sheet = new Image()
  if (intro) sheet.src = '/art/walk.webp'

  function updateLayout() {
    layout = measure()
    const { plan } = layout
    const seat = plan.knots[0]
    line.parentElement.style.height = plan.footer.top + 'px'
    line.setAttribute('d', plan.path)
    markers.replaceChildren(...plan.knots.filter(k => k.marker).map(k => {
      const node = document.createElement('i')
      node.style.left = k.x + 'px'
      node.style.top = k.y + 'px'
      return node
    }))
    // The occupied and empty chairs in the two frames have slightly
    // different centers. Register their castors in the same place.
    chair.style.transform = transform(seat.x, seat.y, seat.size / 400)
    dirty = false
  }

  function portrait(opacity, x = 0, y = 0, scale = 1) {
    host.classList.toggle('at-rest', opacity === 1 && scale === 1)
    actor.style.opacity = opacity
    actor.style.transform = scale === 1 ? '' : transform(x, y, scale)
    if (bubble) bubble.style.opacity = scale === 1 ? 1 : 0
  }

  function enter(progress) {
    const { eyes, entry } = layout
    const pose = entryPose(eyes, entry, progress)
    const scale = pose.size / 468
    canvas.style.opacity = 1 - pose.blend
    canvas.style.visibility = 'visible'
    canvas.style.transform = transform(pose.x - 156 * scale, pose.eye - 58 * scale, scale)
    drawWalk(canvas, sheet, pose.cycles, pose.step, pose.weight, pose.facing)
    portrait(pose.blend, pose.x - eyes.x, pose.eye - eyes.y, mix(.45, 1, pose.zoom))
  }

  function fly() {
    const { plan, eyes, home } = layout
    const pose = flightAt(plan, scroll)
    const first = plan.knots[0]
    const scale = Math.min(1, first.size * .48 / home.width)
    portrait(1 - pose.reveal,
      (first.x - eyes.x) * pose.seat,
      (first.y - first.size * .37 - eyes.y) * pose.seat,
      mix(1, scale, pose.seat))
    figure.style.transform = transform(pose.x, pose.y, pose.size / 400, pose.tilt)
    figure.style.opacity = pose.reveal
    figure.style.filter = pose.mono ? 'grayscale(' + pose.mono + ')' : ''
    if (figure.dataset.action !== pose.action) figure.dataset.action = pose.action
    chair.style.opacity = pose.chair
    chair.style.visibility = pose.seat ? 'visible' : 'hidden'
    root.classList.toggle('arrived', pose.landed)
    host.classList.toggle('in-flight', pose.seat > 0)
    root.style.setProperty('--trail', pose.chair)
  }

  function tick(now) {
    frame = 0
    if (dirty) updateLayout()
    if (intro) {
      if (!sheet.complete) return
      if (!startTime) startTime = now
      const progress = clamp((now - startTime) / ENTRY_MS)
      if (progress >= 1 || scrollY > 12 || !sheet.naturalWidth) return done()
      enter(progress)
      schedule()
      return
    }
    const dt = Math.min(75, now - previous)
    previous = now
    // Limit lag after a jump via the navigation or a large touch fling.
    const delta = scrollY - scroll
    scroll = scrollY - Math.sign(delta) * Math.min(Math.abs(delta), innerHeight * .28) * Math.exp(-dt / 64)
    if (Math.abs(scrollY - scroll) < .2) scroll = scrollY
    else schedule()
    fly()
  }

  function schedule() {
    if (!frame && !destroyed) frame = requestAnimationFrame(tick)
  }
  function resize() { dirty = true; schedule() }
  const observer = new ResizeObserver(resize)
  for (const el of document.querySelectorAll('main > section, .skill-info, footer, .street')) observer.observe(el)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', resize)
  sheet.onload = sheet.onerror = schedule
  if (!intro) tick(previous)
  else schedule()
  return () => {
    destroyed = true
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', resize)
    cancelAnimationFrame(frame)
    portrait(1)
    host.classList.remove('in-flight')
    canvas.style.visibility = 'hidden'
  }
}

export default function WalkDirector({ phase, setPhase }) {
  const root = useRef(null)
  useLayoutEffect(() => startDirector(root.current, phase === 'walk', () => setPhase('wave')), [phase, setPhase])
  return (
    <div className="flight-stage" ref={root} aria-hidden="true">
      <svg className="trail" width="100%" height="100%"><path fill="none" /></svg>
      <div className="landmarks" />
      <div className="chair"><Sprite action="empty" /></div>
      <div className="flyer">
        {['seated', 'lift', 'drift', 'dive', 'point', 'reach', 'laptop', 'tuck', 'wave'].map(action =>
          <Sprite key={action} action={action} />)}
      </div>
      <canvas className="traveller" width="672" height="1020" />
    </div>
  )
}
