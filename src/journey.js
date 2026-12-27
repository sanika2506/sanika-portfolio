import { HEIGHT, STEP, clamp, mix, smooth } from './gait.js'

export const ENTRY_MS = 2000
const ENTRY_STEPS = 0.76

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

// Coordinates are in the page, not the viewport. The dashed line and
// character share exactly the same cubic between each pair of landmarks.
export function planFlight({ width: w, height: h, hero, about, skills, work, street, end, footer }) {
  const phone = w <= 760
  const unit = Math.min(w * 0.255, h * 0.41, 384)
  const gap = (a, b, t) => mix(a.bottom, b.top, t)
  const knots = []
  function add(x, y, size, tilt, action, marker = false) {
    const prev = knots.at(-1)
    knots.push({ x: x * w, y: Math.max(y, (prev?.y ?? 0) + 1), size, tilt, action, marker })
  }

  const seat = Math.min(w * (phone ? .61 : .34), h * (phone ? .3 : .56), 560)
  const start = phone ? hero.stage : hero.bottom * .615
  add(phone ? .708 : .801, start, seat, 0, 'seated')
  add(phone ? .76 : .806, start + seat * .04, seat, 0, 'seated')
  if (phone) {
    add(.862, hero.text - 30, unit * 1.12, -13, 'lift')
    add(.917, hero.bottom - 64, unit * .63, -8, 'drift')
  } else {
    add(.846, hero.bottom - seat * .1, unit * 1.08, -23, 'lift')
  }
  add(.79, gap(hero, about, .48), unit * 1.24, -40, 'drift', true)
  add(.86, about.top + about.height * .18, unit * .96, -16, 'drift')
  add(.852, about.top + about.height * .54, unit, 28, 'drift', true)
  add(.862, about.bottom - 24, unit * .92, -24, 'drift')
  add(.79, gap(about, skills, .29), unit * 1.12, -28, 'dive')
  add(.25, gap(about, skills, .75), unit * 1.16, -12, 'dive', true)
  const left = phone ? .134 : .235
  const pointer = phone ? unit * 1.4 : unit * 1.53
  add(left, skills.top + 40, pointer * .91, 14, 'point')
  add(left + .028, skills.top + skills.height * .49, pointer, 8, 'point', true)
  add(left, skills.bottom - 20, pointer * .84, 6, 'point')
  add(.235, gap(skills, work, .25), unit * 1.13, 14, 'reach')
  add(.77, gap(skills, work, .73), unit * 1.08, 39, 'reach', true)
  const right = phone ? .89 : .795
  const desk = unit * (phone ? 1.05 : 1.15)
  add(right, work.top + 53, desk, 0, 'laptop')
  add(right - (phone ? .007 : .025), work.top + work.height * .35, desk * 1.05, 0, 'laptop', true)
  add(right + .009, work.top + work.height * .73, desk, 0, 'laptop')
  add(right, work.bottom, desk * .93, 0, 'laptop')
  add(.762, gap(work, footer, .32), unit * .99, 35, 'tuck')
  add(.649, gap(work, footer, .78), unit * .83, 255, 'tuck', true)
  add(phone ? .845 : .653, footer.top + 25, unit * .65, 345, 'drift')
  add(phone ? .84 : .67, street.top - 16, unit * .64, 375, 'drift')
  add(.5, street.top + street.height * .435, street.size * .83, 360, 'wave')
  add(.5, street.top + street.height * .645, street.size, 360, 'wave')

  // A third of the vertical interval on each control point gives a linear
  // y(t), so reversing a scroll retraces precisely the same Bézier.
  let path = 'M' + knots[0].x + ',' + knots[0].y
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 1], b = knots[i], dy = (b.y - a.y) / 3
    path += ' C' + a.x + ',' + (a.y + dy) + ' ' + b.x + ',' + (b.y - dy) + ' ' + b.x + ',' + b.y
  }
  const sit = Math.min(h * .20, start * .39)
  const takeoff = Math.max(sit + h * .04, start - h * .47)
  const approach = Math.min(end - h * .4, footer.top - h * .53)
  return { knots, path, sit, takeoff, approach, end, h, footer, street }
}

export function samplePath(knots, y) {
  let i = 1
  while (i < knots.length - 1 && y > knots[i].y) i++
  const a = knots[i - 1], b = knots[i]
  const t = clamp((y - a.y) / (b.y - a.y))
  const s = smooth(t)
  return {
    x: mix(a.x, b.x, s), y: mix(a.y, b.y, t),
    size: mix(a.size, b.size, s), tilt: mix(a.tilt, b.tilt, s),
    action: t < .5 ? a.action : b.action,
  }
}

export function flightAt(plan, scroll) {
  const { knots, sit, takeoff, approach, end, h, footer, street } = plan
  const start = knots[0], finish = knots.at(-1)
  const mid = Math.min(approach, takeoff + h * .36)
  let y
  if (scroll <= mid) {
    const t = clamp((scroll - takeoff) / (mid - takeoff))
    // The subject accelerates to catch the camera, then matches its speed.
    y = mix(start.y, mid + h * .49, smooth(t)) + (t - 1) * t * t * (mid - takeoff)
  } else if (scroll < approach) {
    y = scroll + h * .49
  } else {
    const t = clamp((scroll - approach) / (end - approach))
    y = mix(approach + .49 * h, finish.y, 1 - (1 - t) ** 1.7)
  }
  return {
    ...samplePath(knots, y),
    seat: smooth(scroll / sit),
    reveal: scroll >= sit * .81 ? 1 : 0,
    chair: y > mix(knots[1].y, knots[2].y, .5) ? 1 : 0,
    mono: smooth((y - footer.top + 60) / 105),
    landed: y >= street.top + street.height * .32,
  }
}
