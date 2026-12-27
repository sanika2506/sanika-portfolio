import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { motion, useInView } from 'framer-motion'
import { useReducedMotion } from './motion-settings'
import { Pose, ease } from './Character'
import { roadCastResults, routingScenarios } from './project-states'
import { createRoutingDiagram } from './routing-diagram'

const base = 'https://github.com/sanika2506/'
const work = [
  {
    name: 'ResQMesh',
    stack: 'Java · Network simulation',
    text: 'Can an emergency message reach the hospital? My simulator finds the shortest route through devices that can forward a message at its priority level.',
    links: [
      ['Routing code', 'ResQMesh/blob/main/src/main/java/com/resqmesh/routing/ShortestPathStrategy.java#L69-L111'],
      ['Routing test', 'ResQMesh/blob/main/src/test/java/com/resqmesh/routing/ShortestPathStrategyTest.java#L106-L134'],
    ],
    Preview: Routing,
  },
  {
    name: 'RoadCast',
    stack: 'Python · Machine learning',
    text: 'I compared hourly traffic forecasts against a historical average at a westbound I-94 sensor. Then I checked how often the model underestimated severe traffic.',
    links: [
      ['Training code', 'RoadCast/blob/main/VSEC_DS%20PROJECT/app/models/train_evaluate.py'],
      ['Evaluation report', 'RoadCast/blob/main/VSEC_DS%20PROJECT/reports/model/evaluation_report.json'],
    ],
    Preview: Traffic,
  },
  {
    name: 'VastraIQ',
    stack: 'Python · Layout optimization',
    text: 'I compared ways to pack rectangular pattern pieces onto a fabric roll. Each layout has to stay within the fabric edges and respect which pieces can rotate.',
    links: [
      ['Packing code', 'VastraIQ/blob/main/backend/packing.py#L93-L176'],
      ['Tests', 'VastraIQ/blob/main/backend/test_packing.py'],
    ],
    Preview: Fabric,
  },
]

function Choices({ label, options, selected, onSelect }) {
  return (
    <div className="choices flex flex-wrap" role="group" aria-label={label}>
      {Object.entries(options).map(([id, text]) => (
        <button key={id} aria-pressed={id === selected} onClick={() => onSelect(id)}>{text}</button>
      ))}
    </div>
  )
}

function Routing() {
  const [mode, setMode] = useState('normal')
  const scenario = routingScenarios[mode]
  const ref = useRef(null)
  const visible = useInView(ref)
  const reduced = useReducedMotion()
  useEffect(() => {
    const diagram = createRoutingDiagram(ref.current, scenario)
    const packet = { progress: 0 }
    let tween, disposed = false
    if (visible && !reduced && scenario.path.length) {
      import('gsap').then(({ gsap }) => {
        if (disposed) return
        tween = gsap.to(packet, {
          progress: 1, ease: 'none', repeat: -1, duration: 2.1, repeatDelay: 0.5,
          onUpdate: () => diagram.draw(scenario, packet.progress),
        })
      }).catch(() => { /* The static route is already visible. */ })
    }
    return () => {
      disposed = true
      tween?.kill()
      diagram.destroy()
    }
  }, [scenario, reduced, visible])
  return (
    <>
      <Choices label="Routing test scenario" selected={mode} onSelect={setMode}
        options={{ normal: 'Normal', critical: 'Critical', station: 'Connect station' }} />
      <div className="routing-plot relative">
        <canvas ref={ref} aria-hidden="true" />
        <span className="sender">Sender</span><span className="phone">Student phone</span>
        <span className="hospital">Hospital</span><span className="station">Security station</span>
      </div>
      <p aria-live="polite"><strong>{scenario.title}</strong> {scenario.detail}</p>
    </>
  )
}

function Traffic() {
  const [mode, setMode] = useState('compare')
  const { rows, unit, maximum, note } = roadCastResults[mode]
  return (
    <>
      <Choices label="RoadCast evaluation view" selected={mode} onSelect={setMode}
        options={{ compare: 'Compare models', severe: 'Severe traffic' }} />
      <div aria-live="polite" className="metrics">
        <p>{unit}</p>
        {rows.map(row => (
          <div key={row.label}>
            <div className="flex justify-between"><span>{row.label}</span><strong>{row.value}</strong></div>
            <div className="track" aria-hidden="true">
              <motion.span className={row.accent} initial={{ scaleX: 0 }} animate={{ scaleX: row.value / maximum }}
                transition={{ ease, duration: 0.65 }} />
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite">{note}</p>
    </>
  )
}

function Fabric() {
  const [mode, setMode] = useState('locked')
  const turn = mode === 'rotate'
  return (
    <>
      <Choices label="Fabric example" selected={mode} onSelect={setMode}
        options={{ locked: 'Fixed grain', rotate: 'Allow rotation' }} />
      <div className="cloth grid" aria-hidden="true">
        <span>A</span><span>B</span>
        {turn && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>C</motion.span>}
      </div>
      <p aria-live="polite"><strong>Illustration · {turn ? '3' : '2'} of 3 pieces fit.</strong> {turn
        ? 'Turning piece C by 90° fills the remaining 2 × 4 space.'
        : 'With a fixed grain, only two 4 × 2 pieces fit on this 6 × 4 sheet.'}</p>
    </>
  )
}

export default function Projects() {
  const [index, setIndex] = useState(0)
  const [activity, setActivity] = useState(0)
  const { name, text, links, Preview } = work[index]
  return (
    <section className="projects" id="projects" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="projects-heading flex justify-between items-end">
          <h2 id="projects-title">Selected <em>projects.</em></h2>
          <Pose type="laptop" reacting={activity} />
        </div>
        <div className="project-layout grid" onClick={e => {
          if (e.target.closest('button')) setActivity(n => n + 1)
        }}>
          <div className="project-list" role="group" aria-label="Select a project">
            {work.map((item, i) =>
              <button key={item.name} aria-pressed={i === index} aria-controls="project-story"
                className="flex w-full text-left items-center justify-between" onClick={() => setIndex(i)}>
                <span>{item.name}<small>{item.stack}</small></span>
                <ArrowRight />
              </button>
            )}
          </div>
          <article id="project-story" aria-label={name}>
            <motion.div key={name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease }}>
              <h3>{name}</h3>
              <p>{text}</p>
              <div className="experiment">
                <Preview />
              </div>
              <div className="flex gap-x-6 flex-wrap gap-y-3">
                {links.map(([label, path]) => (
                  <a key={label} href={base + path} className="inline-link">{label} <ArrowUpRight size={16} /></a>
                ))}
              </div>
            </motion.div>
          </article>
        </div>
      </div>
    </section>
  )
}
