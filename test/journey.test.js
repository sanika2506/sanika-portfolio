import test from 'node:test'
import assert from 'node:assert/strict'
import { planFlight, samplePath, flightAt, entryPose } from '../src/journey.js'

const box = (top, height) => ({ top, height, bottom: top + height })

for (const [width, height] of [[320, 568], [390, 844], [820, 1180], [1280, 720], [1920, 1080]]) {
  const phone = width <= 760
  const room = Math.max(700, height)
  const gap = phone ? 208 : 360
  const hero = { ...box(0, room), stage: room * .48, text: room - 225 }
  const about = box(hero.bottom + gap / 2, phone ? 810 : 630)
  const skills = box(about.bottom + gap, 600)
  const work = box(skills.bottom + gap, 900)
  const footer = box(work.bottom + gap / 2, Math.max(680, height))
  const street = box(footer.top + footer.height * .4, footer.height * .6)
  street.size = street.height * .68
  const end = footer.bottom - height
  const plan = planFlight({ width, height, hero, about, skills, work, footer, street, end })

  test('follows each bend and reaches the crowd at ' + width, () => {
    const seen = new Set()
    let previous = 0
    for (let pos = 0; pos <= end; pos++) {
      const frame = flightAt(plan, pos)
      assert.ok(frame.y >= previous && frame.x > 0 && frame.x < width)
      previous = frame.y
      seen.add(frame.action)
    }
    assert.deepEqual([...seen], ['seated', 'lift', 'drift', 'dive', 'point', 'reach', 'laptop', 'tuck', 'wave'])
    const landing = flightAt(plan, end)
    assert.equal(landing.x, width / 2)
    assert.equal(landing.landed, true)
    assert.ok(landing.y + landing.size / 2 < footer.bottom)
    for (const k of plan.knots.toReversed()) {
      const at = samplePath(plan.knots, k.y)
      assert.ok(Math.abs(at.x - k.x) < 1e-5)
      assert.equal(at.action, k.action)
    }
  })
}

test('entrance ends on the portrait at rest', () => {
  const eyes = { x: 913, y: 205 }
  const stage = { width: 1200, height: 482, bottom: 650 }
  const pose = entryPose(eyes, stage, 1)
  assert.equal(pose.weight, 0)
  assert.equal(pose.x, eyes.x)
  assert.equal(pose.eye, eyes.y)
  assert.equal(pose.blend, 1)
})
