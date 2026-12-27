// Coordinates are in the walking artwork's local space. The figure faces left.
// One unit of phase is a full gait cycle, from one footfall to the next on the same side.
export const HEIGHT = 468
export const FLOOR = 485
export const STEP = 156
const TAU = 2 * Math.PI
export const clamp = x => Math.max(0, Math.min(1, x))
export const mix = (a, b, t) => a + (b - a) * t
export function smooth(x) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

function foot(phase, step, weight) {
  const t = phase - Math.floor(phase + 0.25)
  // Track the planted sole at exactly the opposite velocity to the hips.
  // During swing, continue that velocity at both ends to avoid a hitch at contact.
  const swing = clamp((t - 0.31) / 0.44)
  const plant = 2 * step * (t - smooth(swing))
  const lift = Math.sin(Math.PI * swing) ** 2
  const roll = t < 0
    ? 0.19 * (1 - smooth((t + 0.25) / 0.105))
    : -0.86 * smooth((t - 0.14) / 0.26) * (1 - smooth((t - 0.42) / 0.23))
      + 0.19 * smooth((t - 0.65) / 0.10)
  const angle = roll * weight
  // Rotate around the heel on landing and around the toe at push-off.
  const pivot = angle >= 0 ? 12 : -50
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const x = plant * weight + pivot * (1 - cos) + 32 * sin
  const y = FLOOR - 32 * cos - pivot * sin - weight * lift * 17
  return { x, y, angle, swing: t > 0.31 }
}

export function knee(hip, ankle) {
  const dx = ankle.x - hip.x, dy = ankle.y - hip.y
  const reach = Math.hypot(dx, dy)
  const bend = Math.sqrt(Math.max(0, 121 ** 2 - reach ** 2 / 4))
  return {
    x: hip.x + dx / 2 - dy / reach * bend,
    y: hip.y + dy / 2 + dx / reach * bend,
  }
}

export function gait(cycles, step = STEP, weight = 1) {
  const beat = TAU * cycles
  const sway = Math.sin(beat)
  const bob = (1 - Math.cos(2 * beat - 0.25)) / 2
  const hipY = 212 + (11 * bob) * weight
  function side(near) {
    const sign = near ? 1 : -1
    const ankle = foot(cycles + (near ? 0 : 0.5), step, weight)
    ankle.x += sign * (5 + 6 * (1 - weight))
    const hip = { x: sign * (7 + 3 * sway * weight), y: hipY }
    const shoulder = { x: sign * (16 - 5 * sway * weight), y: hipY - 94 }
    const angle = weight * sign * Math.sin(beat - 0.22) * 0.47 - 0.10
    const flex = 0.19 + weight * (0.12 + sign * sway * 0.1)
    const elbow = { x: shoulder.x - 65 * Math.sin(angle), y: shoulder.y + 65 * Math.cos(angle) }
    const wrist = { x: elbow.x - 63 * Math.sin(angle + flex), y: elbow.y + 63 * Math.cos(angle + flex) }
    return { hip, knee: knee(hip, ankle), ankle, shoulder, elbow, wrist, handAngle: angle + flex }
  }
  return { near: side(true), far: side(false), hipY, beat, weight }
}

