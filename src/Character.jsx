import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from './motion-settings'
import { ArrowRight, Terminal } from 'lucide-react'

export const ease = [0.22, 1, 0.36, 1]
const greeting = "Hi, I'm Sanika! Welcome to my portfolio."

function TypedGreeting({ instant }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (instant) return
    let index = 0
    let timer
    function next() {
      setCount(++index)
      if (index < greeting.length) timer = setTimeout(next, greeting[index-1] === '!' ? 195 : 36)
    }
    timer = setTimeout(next, 350)
    return () => clearTimeout(timer)
  }, [instant])
  return (
    <p className="speech">
      <span className="sr-only">{greeting}</span>
      <span aria-hidden="true">
        {instant ? greeting : greeting.slice(0, count)}
        {!instant && count < greeting.length && <>
          <span className="caret" /><span className="invisible">{greeting.slice(count)}</span>
        </>}
      </span>
    </p>
  )
}

// The portrait is split at the wrist. Rotate only the hand around the joint.
export function Wave({ className = '' }) {
  const [replay, setReplay] = useState(0)
  return (
    <div className={'portrait ' + className} aria-hidden="true"
      onPointerEnter={() => setReplay(n => n + 1)}>
      <div className="actor">
        <img className="body" width="1024" height="1536" src="/art/sanika.webp" draggable="false" alt="" />
        <img className="hand" key={replay} width="1024" height="1536" src="/art/sanika.webp" draggable="false" alt="" />
      </div>
    </div>
  )
}

export function Loader({ skip }) {
  return (
    <div className="loader fixed inset-0 z-50 grid place-items-center" role="status" aria-label="Loading Sanika’s portfolio">
      <div className="loader-window absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src="/art/sanika.webp" alt="" />
      </div>
      <div className="loader-command flex items-center gap-4 font-mono" aria-hidden="true">
        <Terminal size={23} color="#ff9579" />
        <span>npm run sanika</span>
      </div>
      <div className="load-track absolute bottom-0 left-0 w-full" aria-hidden="true" />
      <button onClick={skip} className="skip-intro absolute flex items-center gap-3 rounded-full">
        Skip intro <ArrowRight size={16} />
      </button>
    </div>
  )
}

export function HeroCharacter({ phase }) {
  const full = phase === 'ready' || phase === 'wave'
  return (
    <div className="character-stage">
      <div className={'hero-portrait ' + (full ? '' : 'entering')}>
        <Wave />
      </div>
      {full && <div className="bubble-wrap">
        <motion.div
          initial={phase === 'wave' ? { opacity: 0, scale: 0.65, y: 12 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.22, ease }}>
          <TypedGreeting instant={phase === 'ready'} />
        </motion.div>
      </div>}
    </div>
  )
}

export function Sprite({ action }) {
  return (
    <div className={'sprite sprite-' + action} aria-hidden="true">
      <div className="photo" />
      {action === 'wave' && <div className="photo palm" />}
      {action === 'laptop' && <div className="photo glance" />}
    </div>
  )
}

export function Pose({ type, reacting = false }) {
  const reduced = useReducedMotion()
  const [lookUp, setLookUp] = useState(false)
  useEffect(() => {
    if (type !== 'laptop' || !reacting || reduced) return
    setLookUp(true)
    const timer = setTimeout(() => setLookUp(false), 1600)
    return () => clearTimeout(timer)
  }, [type, reacting, reduced])
  return (
    <div className={'pose ' + type + (lookUp ? ' look-up' : '')} aria-hidden="true">
      <Sprite action={type} />
    </div>
  )
}
