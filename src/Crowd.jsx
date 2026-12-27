import { useLayoutEffect, useRef } from 'react'

// A different order and different amounts of foreground parallax keep
// the two rows independent. The gap opens on scroll and follows the cursor.
const rows = [
  [9, 5, 2, 8, 11, 1, 4, 6, 0, 3, 10, 7, 5, 11, 2, 6],
  [8, 0, 7, 3, 9, 10, 2, 5, 11, 1, 4, 6],
]
const sizes = [1, .95, 1.1, .89, 1.05, .92, 1.04, 1.09, .93, 1.08, 1.02, .94]

export default function Crowd({ progress, reduced }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reduced) return
    const street = ref.current.parentElement
    const people = [...ref.current.children]
    let pointer = null, center = .5, frame = 0, last = 0
    function draw(now) {
      frame = 0
      const dt = Math.min(64, now - last)
      last = now
      const open = Math.max(0, Math.min(1, (progress.get() - .56) / .43))
      const focus = pointer ?? .5
      center += (focus - center) * (1 - Math.exp(-dt / 105))
      if (Math.abs(center - focus) > .0002) schedule()
      people.forEach(person => {
        const front = person.dataset.row === '1'
        const position = Number(person.dataset.x)
        const dist = position - center
        const push = Math.tanh(dist * 23) * Math.exp(-dist * dist * 11)
        const apart = (front ? 1.22 : .87) * push * open
        const drift = (1 - open) * (front ? -1.8 : 1.2)
        person.style.translate = (apart + drift) * 100 + '% ' + (1 - open) * (front ? 50 : 28) + '%'
      })
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function aim(event) {
      const bounds = street.getBoundingClientRect()
      pointer = (event.clientX - bounds.left) / bounds.width
      schedule()
    }
    function release() { pointer = null; schedule() }
    const unsubscribe = progress.on('change', schedule)
    street.addEventListener('pointermove', aim)
    street.addEventListener('pointerdown', aim)
    street.addEventListener('pointerleave', release)
    street.addEventListener('pointercancel', release)
    schedule()
    return () => {
      unsubscribe()
      cancelAnimationFrame(frame)
      street.removeEventListener('pointermove', aim)
      street.removeEventListener('pointerdown', aim)
      street.removeEventListener('pointerleave', release)
      street.removeEventListener('pointercancel', release)
      people.forEach(person => { person.style.translate = '' })
    }
  }, [progress, reduced])

  return (
    <div className="crowd" ref={ref}>
      {rows.map((row, r) => row.map((id, i) => {
        const x = (i - .5) / (row.length - 2)
        return <div className="pedestrian" data-row={r} key={r + ':' + i} data-x={x} style={{
          left: x * 100 + '%', '--scale': sizes[(i + r * 5) % sizes.length],
          '--delay': -i * .83 + 's', '--face': x < .5 ? 1 : -1,
          '--col': id % 6, '--row': id < 6 ? 0 : 1,
          '--part': x < .5 ? '-54%' : '54%',
        }}><div /></div>
      }))}
    </div>
  )
}
