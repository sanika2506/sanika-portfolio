import { HEIGHT, STEP, clamp, mix, smooth } from './gait.js'

export const ENTRY_MS = 2000
const ENTRY_STEPS = 0.76

// A route starts as the previous scene leaves the viewport. A link to any
// section lands in a quiet interval with its character already in place.
export function planRoutes(stops, { width, height, header, floorHeight, end }) {
  const phone = width <= 760
  let previous = 0
  return stops.slice(1).map((stop, i) => {
    const from = stops[i]
    const footer = i === 3
    const leftSide = i === 1 && !phone
    const landing = Math.min(end, stop.top - header)
    const finish = footer ? Math.min(end, Math.max(landing, stop.y - height * 0.49)) : landing
    const start = Math.max(previous, stop.top - height * 0.94, finish - height * 1.35)
    previous = finish + height * 0.055
    const size = footer ? Math.min(floorHeight, width * 0.23) : floorHeight
    // If the departing pose has already scrolled out, let the next step
    // enter from the same edge instead of pulling it over the article.
    const offscreen = from.y - start < header + size * 0.27
    const origin = offscreen ? (i === 2 ? -size * 0.24 : width + size * 0.24) : from.x
    const dx = stop.x - origin
    const distance = Math.abs(dx)
    const strides = Math.max(1, Math.round(distance / (size * STEP / HEIGHT)))
    return {
      from, stop, start, finish, offscreen, origin, dx,
      size, leftSide, footer, strides, facing: dx < 0 ? -1 : 1,
      step: Math.min(166, distance * HEIGHT / (strides * size)),
      floor: footer ? stop.street + size * 0.94 : stop.top + (i === 1 ? -16 : size + 8),
    }
  })
}

export function locate(routes, scroll) {
  for (const route of routes) {
    if (scroll <= route.start) return { rest: route.from.id }
    if (scroll < route.finish) return { route, progress: (scroll - route.start) / (route.finish - route.start) }
  }
  return { rest: routes.at(-1).stop.id }
}

// Ease in and out over the first and last fraction of a stride. Through
// mid-stride the path is linear so the supporting foot stays planted.
function travel(t, ramp) {
  const speed = 1 / (1 - ramp)
  if (t < ramp) return speed * t * t / (2 * ramp)
  if (t > 1 - ramp) return 1 - speed * (1 - t) ** 2 / (2 * ramp)
  return speed * (t - ramp / 2)
}

export function entryPose(stop, area, progress) {
  const { width, height, bottom } = area
  const t = clamp(progress / ENTRY_STEPS)
  const forward = travel(t, 0.18)
  const distance = width + height * 0.19 - stop.x
  const steps = Math.max(2, Math.round(distance * HEIGHT / (height * STEP)))
  const arrive = smooth((progress - 0.72) / 0.28)
  const size = height * (0.94 + 0.06 * forward)
  return {
    facing: -1, step: Math.min(164, distance * HEIGHT / (height * steps)),
    cycles: 0.25 + forward * steps / 2,
    weight: 1 - smooth((t - 0.78) / 0.22),
    x: stop.x + distance * (1 - forward),
    eye: mix(bottom - size * 0.91, stop.y, arrive),
    size: size * (1 + 0.65 * arrive),
    blend: smooth((progress - 0.80) / 0.12), zoom: arrive,
  }
}

export function walkingPose(route, progress, view) {
  const { size, from, stop, origin, dx, strides, step, floor, offscreen, leftSide, footer } = route
  const depart = offscreen ? 1 : smooth(progress / 0.22)
  const arrive = smooth((progress - 0.76) / 0.24)
  const distance = travel(clamp((progress - (offscreen ? 0 : 0.10)) / (offscreen ? 0.9 : 0.8)), 0.13)
  const angle = Math.sin(distance * Math.PI)
  // Move in document space across the gap between sections. Keep the first
  // heel strike and the last toe-off inside the viewport on shorter screens.
  const ground = leftSide
    ? mix(from.y + size * 0.9, stop.y + size * 0.9, distance)
    : Math.min(floor, view.scroll + view.height * 0.95)
  const eye = mix(mix(from.y, ground - size * 0.91, depart), stop.y, arrive)
  const fadingOut = !offscreen && progress < 0.16
  const blend = fadingOut ? 1 - smooth((progress - 0.08) / 0.08) : smooth((progress - 0.84) / 0.08)
  return {
    x: origin + dx * distance,
    eye: eye - view.scroll,
    size: size * (1 + 0.1 * angle * (leftSide ? 1 : 0)),
    facing: route.facing,
    cycles: 0.25 + distance * strides / 2,
    weight: (offscreen ? 1 : smooth(distance * strides * 2)) * smooth((1 - distance) * strides * 2),
    step, blend, zoom: fadingOut ? 1 - depart : arrive, footer,
    dock: fadingOut ? from : stop,
  }
}

