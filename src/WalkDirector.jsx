import { useLayoutEffect, useRef } from 'react'
import { drawWalk } from './draw-walk'
import { clamp, mix } from './gait'
import { ENTRY_MS, entryPose, locate, planRoutes, walkingPose } from './journey'

// The landmarks are percentages of the actual artwork, including transparent
// margins. Match eye position and head scale when changing camera distance.
const marks = [
  ['home', '.hero-portrait', 0.54, 0.157, 0.224],
  ['about', '.about-pose', 0.478, 0.25, 0.15],
  ['skills', '.pointing', 0.275, 0.23, 0.15],
  ['projects', '.laptop', 0.33, 0.26, 0.15],
  ['contact', '.goodbye', 0.54, 0.157, 0.224],
]

function measure() {
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  const floorHeight = document.querySelector('.stride-height').getBoundingClientRect().height
  const stops = marks.map(([id, selector, eyeX, eyeY, face]) => {
    const section = document.getElementById(id)
    const host = section.querySelector(selector)
    const rect = host.getBoundingClientRect()
    const portrait = id === 'home' || id === 'contact'
    const h = portrait ? rect.width * 1.5 : rect.height
    return {
      id, host, top: section.getBoundingClientRect().top + scrollY,
      x: rect.left + rect.width * eyeX,
      y: rect.top + scrollY + h * eyeY,
      face: rect.width * face, eyeX: eyeX * rect.width, eyeY: eyeY * h,
    }
  })
  stops.at(-1).street = document.querySelector('.street').getBoundingClientRect().top + scrollY
  const stage = document.querySelector('.character-stage').getBoundingClientRect()
  const bottom = stage.top + scrollY + stage.height * (width <= 760 ? 0.97 : 0.88)
  const entryHeight = Math.min(stage.height * 0.74, width * (width <= 760 ? 0.72 : 0.41), 660)
  return {
    height, stops, entrance: { width, height: entryHeight, bottom },
    routes: planRoutes(stops, { width, height, header, floorHeight, end: document.documentElement.scrollHeight - height }),
  }
}

function startDirector(canvas, intro, done) {
  const sheet = new Image()
  sheet.src = '/art/walk.webp'
  const bubble = document.querySelector('.bubble-wrap')
  let layout, frame, dirty = true, destroyed = false
  let scroll = scrollY, previous = performance.now()
  let startTime = 0, ready = false
  let resting = null

  function station(stop, opacity, x = 0, y = 0, scale = 1) {
    const layer = stop.host.querySelector('.actor')
    layer.style.transformOrigin = stop.eyeX + 'px ' + stop.eyeY + 'px'
    layer.style.transform = scale === 1 && !x && !y ? '' : 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
    layer.style.opacity = opacity
    layer.style.visibility = opacity ? '' : 'hidden'
    stop.host.classList.toggle('at-rest', opacity === 1 && scale === 1)
    if (stop.id === 'about') stop.host.style.setProperty('--arch', opacity)
    if (stop.id === 'home' && bubble) bubble.style.opacity = opacity
  }

  function park(id) {
    if (resting === id) return
    resting = id
    canvas.style.visibility = 'hidden'
    for (const stop of layout.stops) station(stop, stop.id === id ? 1 : 0)
  }

  function show(pose) {
    resting = null
    for (const stop of layout.stops) {
      if (stop !== pose.dock || !pose.blend) {
        station(stop, 0)
        continue
      }
      const scale = mix(Math.min(1, pose.size * 0.1 / stop.face), 1, pose.zoom)
      station(stop, pose.blend, pose.x - stop.x, pose.eye + scrollY - stop.y, scale)
    }
    canvas.style.visibility = pose.blend >= 1 ? 'hidden' : 'visible'
    if (pose.blend >= 1) return
    const scale = pose.size / 468
    const x = pose.x - (168 + pose.facing * 11) * scale
    const y = pose.eye - 60 * scale
    canvas.style.opacity = 1 - pose.blend
    canvas.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
    canvas.style.filter = pose.footer ? 'grayscale(1) drop-shadow(0 0 6px #ffcba45c)' : ''
    drawWalk(canvas, sheet, pose.cycles, pose.step, pose.weight, pose.facing)
  }

  function tick(now) {
    frame = 0
    if (dirty) {
      layout = measure()
      resting = null
      dirty = false
    }
    if (!ready) return
    const elapsed = Math.min(60, now - previous)
    previous = now
    if (intro) {
      if (!startTime) startTime = now
      const progress = clamp((now - startTime) / ENTRY_MS)
      if (progress < 1 && scrollY < 12) {
        show({ ...entryPose(layout.stops[0], layout.entrance, progress), dock: layout.stops[0] })
        schedule()
        return
      }
      done()
      return
    }

    // Filter wheel and touch jitter, then stop drawing as soon as scrolling stops.
    scroll += (scrollY - scroll) * (1 - Math.exp(-elapsed / 60))
    if (Math.abs(scrollY - scroll) < 0.35) scroll = scrollY
    else schedule()
    const { rest, route, progress } = locate(layout.routes, scroll)
    if (rest) park(rest)
    else show(walkingPose(route, progress, { scroll, height: layout.height }))
  }

  function schedule() {
    if (!frame && !destroyed) frame = requestAnimationFrame(tick)
  }
  function resize() { dirty = true; schedule() }

  const observer = new ResizeObserver(resize)
  for (const [id] of marks) observer.observe(document.getElementById(id))
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', resize)
  sheet.decode().then(() => {
    if (destroyed) return
    ready = true
    schedule()
  }).catch(() => { if (!destroyed && intro) done() })
  schedule()

  return () => {
    destroyed = true
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', resize)
    cancelAnimationFrame(frame)
    for (const stop of layout?.stops ?? []) station(stop, 1)
    canvas.style.visibility = 'hidden'
  }
}

export default function WalkDirector({ phase, setPhase }) {
  const canvas = useRef(null)
  useLayoutEffect(() => startDirector(canvas.current, phase === 'walk', () => setPhase('wave')), [phase, setPhase])
  return (
    <>
      <div className="stride-height" aria-hidden="true" />
      <canvas ref={canvas} className="traveller" width="672" height="1020" aria-hidden="true" />
    </>
  )
}

