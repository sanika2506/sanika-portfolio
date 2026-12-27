import { useEffect, useState, useRef } from 'react'
import { motion, MotionConfig, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowDownRight, ArrowUpRight, ArrowUp, Cpu, SquareTerminal, MapPin, Menu, Minus, Pause, Play, Plus, RotateCcw, X } from 'lucide-react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { ease, HeroCharacter, Loader, Pose } from './Character'
import Crowd from './Crowd'
import WalkDirector from './WalkDirector'
import { ReducedMotion, useReducedMotion, useSystemPreference } from './motion-settings'
import Projects from './Projects'
import './style.css'
import './responsive.css'

const nav = ['Home', 'About', 'Skills', 'Projects']
const profiles = {
  LinkedIn: 'https://www.linkedin.com/in/sanika-shinde-472757386/',
  GitHub: 'https://github.com/sanika2506',
  LeetCode: 'https://leetcode.com/u/sanika2506/',
}

function Brand() {
  return (
    <a className="brand inline-flex items-center gap-2.5" href="#home">
      <img src="/spark.svg" alt="" width="32" height="32" />Sanika Shinde
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [atEnd, setAtEnd] = useState(false)
  const toggle = useRef(null)
  const links = useRef(null)
  useEffect(() => {
    if (open) links.current?.querySelector('a')?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section, footer')]
    function sync() {
      setScrolled(window.scrollY > 40)
      setAtEnd(sections.at(-1).getBoundingClientRect().top < 95)
      const past = sections.filter(el => el.getBoundingClientRect().top <= window.innerHeight * 0.4)
      setCurrent(past.at(-1)?.id || 'home')
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    if (open) window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <header className={'site-header fixed inset-x-0 top-0 z-30 ' + (atEnd && !open ? 'at-end ' : '') + (open || scrolled ? 'filled' : '')}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
      onClick={e => { if (e.target.closest('a')) setOpen(false) }}>
      <div className="header-line flex items-center justify-between">
        <Brand />
        <nav ref={links} className={'nav-links ' + (open ? 'open' : '')} id="nav" aria-label="Main">
          {nav.map(label => {
            const id = label.toLowerCase()
            return (
              <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>
                {current === id && <motion.span className="nav-active" layoutId="active" transition={{ duration: 0.38, ease }} />}
                <span className="relative">{label}</span>
              </a>
            )
          })}
        </nav>
        <div className="flex items-center gap-3">
          <a className="talk inline-flex gap-2 items-center" href="#contact">Let’s talk <ArrowUpRight size={17} /></a>
          <button className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="nav"
            aria-expanded={open} ref={toggle} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function Flourish() {
  return <svg viewBox="0 0 60 58" fill="none" className="rays" aria-hidden="true">
    <path d="M9 34 Q6 23 8 6 M21 39 Q28 18 41 9 M31 49 Q42 41 56 39"
      stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
  </svg>
}

function Hero({ phase, onReplay, reduced }) {
  const visible = phase !== 'load'
  return (
    <section className="hero relative" id="home" aria-label="Introduction">
      <div className="hero-inner">
        <motion.div className="hero-name"
          initial={false} animate={{ y: visible ? 0 : 35, opacity: visible ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.72, ease }}>
          <p className="hello relative w-fit">Hello, I’m<Flourish /></p>
          <h1 aria-label="Sanika Shinde">Sanika</h1>
        </motion.div>
        <HeroCharacter phase={phase} />
        <div className="hero-intro">
          <p>I’m an IT engineering student building software and exploring <strong>AI &amp; machine learning.</strong></p>
          <div className="hero-actions flex items-center">
            <a href="#projects" className="btn inline-flex items-center justify-center">View projects <ArrowDownRight size={19} /></a>
            <a href={profiles.GitHub} className="inline-link">GitHub <ArrowUpRight size={18} /></a>
          </div>
        </div>
        <div className="hero-bar flex justify-between items-center">
          <a href="#about" className="scroll-hint inline-flex items-center gap-3"><span className="circle"><ArrowDown size={17} /></span>Scroll to explore</a>
          <span className="location flex items-center gap-1.5"><MapPin size={15} /> Pune, India</span>
          {!reduced && <button className="replay inline-flex items-center gap-2" onClick={onReplay}>
            <RotateCcw size={15} /> Replay intro
          </button>}
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <span className="sticker chip" aria-hidden="true"><Cpu /></span>
        <span className="sticker code" aria-hidden="true"><SquareTerminal /></span>
        <div>
          <div className="eyebrow"><img src="/spark.svg" width="19" alt="" /> About me</div>
          <h2 id="about-title">Sanika <em>Shinde.</em></h2>
          <Pose type="drift" />
        </div>
        <div className="bio">
          <p>I like figuring out why a program makes a particular decision. In one project, that meant tracing a message through a network. In another, it meant looking at the traffic jams my model missed.</p>
          <p>I’m based in Pune and looking for opportunities in software engineering and AI/ML. Away from my laptop, you’ll find me hiking or taking photos.</p>
          <dl>
            <div><dt>PCCOE, Pune</dt><dd>B.Tech in Information Technology · 2025–2029</dd></div>
            <div><dt>IIT Madras</dt><dd>BS in Data Science and Applications</dd></div>
            <div><dt>Microsoft Learn Student Chapter, PCCOE</dt><dd>DevOps Executive</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

const skills = [
  ['Programming', 'Java, Python and C++', 'I use Java for network simulations, Python for model training and C++ to practise data structures and algorithms.'],
  ['AI & machine learning', 'PyTorch, RoBERTa and gradient boosting', 'I’ve fine-tuned a transformer for text classification and compared traffic forecasts against a historical baseline.'],
  ['Frontend', 'React, Tailwind CSS and Framer Motion', 'I built this site with React and used canvas to animate my character’s footsteps and trace message routes.'],
  ['Software testing', 'Unit tests and model evaluation', 'I test what happens when a relay refuses a message, a pattern can’t rotate or a model underestimates traffic.'],
]

function Skills({ reduced }) {
  const [active, setActive] = useState(0)
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  return (
    <section ref={ref} id="skills" className="skills relative" aria-labelledby="skills-title">
      <motion.div className="sky" style={{ y: reduced ? 0 : drift }} />
      <div className="wrap skills-inner relative grid">
        <Pose type="point" />
        <div className="skill-info">
          <h2 id="skills-title">My <em>skills.</em></h2>
          {skills.map(([title, tools, detail], i) => (
            <div key={title} className="skill">
              <button aria-expanded={active === i} aria-controls={'skill-' + i}
                onClick={() => setActive(active === i ? -1 : i)}
                className="flex items-center justify-between w-full text-left gap-2">
                <span>{title}<small>{tools}</small></span>
                {i === active ? <Minus /> : <Plus />}
              </button>
              <motion.div id={'skill-' + i} initial={false} aria-hidden={active !== i}
                animate={{ height: active === i ? 'auto' : 0 }} className="overflow-hidden"
                transition={{ duration: reduced ? 0 : 0.35, ease }}>
                <p>{detail}</p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact({ toggleMotion }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], ['-8%', '0%'])
  return (
    <footer ref={ref} className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="footer-grid grid items-start">
          <div>
            <Brand />
            <p>Software engineering &amp; AI/ML</p>
            {toggleMotion && <button className="motion-switch flex items-center gap-2" onClick={toggleMotion}>
              {reduced ? <Play size={15} /> : <Pause size={15} />}
              {reduced ? 'Resume motion' : 'Pause motion'}
            </button>}
          </div>
          <nav aria-label="Footer" className="footer-nav">{nav.map(label => <a key={label} href={'#' + label.toLowerCase()}>{label}</a>)}</nav>
          <div>
            {Object.entries(profiles).map(([name, url]) =>
              <a className="inline-link" href={url} key={name}>{name} <ArrowUpRight size={17} /></a>)}
          </div>
        </div>
        <div className="farewell flex items-center justify-between">
          <h2 id="contact-title">See you around.</h2>
          <a className="inline-link" href="#home">Back to top <ArrowUp size={17} /></a>
        </div>
      </div>
      <div className="street relative" aria-hidden="true">
        <motion.div className="street-name" style={{ x: reduced ? 0 : x }}>Sanika</motion.div>
        <Pose type="wave" />
        <Crowd progress={scrollYProgress} reduced={reduced} />
      </div>
    </footer>
  )
}

export default function App() {
  const systemReduced = useSystemPreference()
  const [paused, setPaused] = useState(false)
  const reduced = systemReduced || paused
  const [phase, setPhase] = useState(() => {
    const hash = window.location.hash
    return reduced || (hash && hash !== '#home') ? 'ready' : 'load'
  })
  const loading = phase === 'load'
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id === 'work' ? 'projects' : id)?.scrollIntoView({ behavior: 'instant' })
  }, [])
  useEffect(() => {
    if (reduced) {
      setPhase('ready')
      return
    }
    if (phase !== 'load' && phase !== 'walk') return
    const skip = event => { if (event.key === 'Escape') setPhase('ready') }
    document.addEventListener('keydown', skip)
    const timer = loading ? setTimeout(() => setPhase('walk'), 2450) : null
    return () => {
      document.removeEventListener('keydown', skip)
      clearTimeout(timer)
    }
  }, [phase, reduced, loading])
  useEffect(() => {
    if (loading || reduced || !matchMedia('(pointer: fine)').matches) return
    const scroll = new Lenis({ autoRaf: true, lerp: 0.13, stopInertiaOnNavigate: true })
    return () => scroll.destroy()
  }, [loading, reduced])
  function replay() {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPhase('load')
  }
  return (
    <ReducedMotion.Provider value={reduced}>
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        {loading && <Loader skip={() => setPhase('ready')} />}
        <div inert={loading} className={reduced ? 'no-motion' : 'with-journey'}>
          <a className="skip-content" href="#about">Skip introduction</a>
          <Header />
          <main className="scenes">
            <Hero phase={phase} onReplay={replay} reduced={reduced} />
            <About />
            <Skills reduced={reduced} />
            <Projects />
          </main>
          <Contact toggleMotion={systemReduced ? null : () => setPaused(value => !value)} />
          {!loading && !reduced && <WalkDirector phase={phase} setPhase={setPhase} />}
        </div>
      </MotionConfig>
    </ReducedMotion.Provider>
  )
}
