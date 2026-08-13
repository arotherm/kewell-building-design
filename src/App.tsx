import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react'
import type { BlueprintHouseProps } from './components/BlueprintHouse'
import { BrandMark } from './components/BrandMark'
import { InquiryForm } from './components/InquiryForm'
import { IntroSequence } from './components/IntroSequence'
import { ProjectSelector } from './components/ProjectSelector'
import { business, type ProjectType } from './config/business'

gsap.registerPlugin(ScrollTrigger)

const BlueprintHouse = lazy(() =>
  import('./components/BlueprintHouse').then((module) => ({ default: module.BlueprintHouse })),
)

function HouseStudy({ eager = false, ...props }: BlueprintHouseProps & { eager?: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(eager)

  useEffect(() => {
    if (eager || !stageRef.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '320px 0px' })
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [eager])

  return (
    <div ref={stageRef} className="house-stage">
      <Suspense fallback={<HouseLoader />}>
        {visible ? <BlueprintHouse {...props} /> : <HouseLoader />}
      </Suspense>
    </div>
  )
}

function HouseLoader() {
  return (
    <div className="house-loader" aria-hidden="true">
      <svg viewBox="0 0 240 160"><path d="M24 130h192V58L170 22H61L24 58zM24 58h192M71 130V84h42v46M139 76h46v31h-46" /></svg>
      <span>Preparing drawing study</span>
    </div>
  )
}

const chapters = [
  { number: '01', kicker: 'Begin', title: 'Bring the idea.', copy: 'A sketch, a photo, an address, or just the problem you are trying to solve can be enough to begin the conversation.' },
  { number: '02', kicker: 'Understand', title: 'Read the site.', copy: 'The property, existing building and local requirements shape what the project needs—and what is practical.' },
  { number: '03', kicker: 'Resolve', title: 'Develop the design.', copy: 'Massing, layout, circulation and exterior form become a coordinated direction you can understand before construction.' },
  { number: '04', kicker: 'Document', title: 'Make it legible.', copy: 'Plans, elevations, sections and details turn decisions into a drawing package others can review, price and build from.' },
  { number: '05', kicker: 'Move', title: 'Take the next step.', copy: 'With the project clearly documented, the path toward permit review and construction becomes far more organized.' },
]

const services = [
  { layer: 'site' as const, number: '01', name: 'Existing conditions & site thinking', detail: 'Start with the property and what is already there.' },
  { layer: 'plan' as const, number: '02', name: 'Floor plans & spatial design', detail: 'Turn needs, constraints and circulation into a resolved layout.' },
  { layer: 'elevation' as const, number: '03', name: 'Exterior elevations', detail: 'Understand how the project sits, looks and meets the existing building.' },
  { layer: 'section' as const, number: '04', name: 'Building sections', detail: 'Show the relationships that a plan alone cannot explain.' },
  { layer: 'details' as const, number: '05', name: 'Drawing details & coordination', detail: 'Clarify the important junctions, assemblies and project information.' },
]

function App() {
  const [projectType, setProjectType] = useState<ProjectType>('Addition')
  const [storyProgress, setStoryProgress] = useState(0.08)
  const [activeLayer, setActiveLayer] = useState<(typeof services)[number]['layer'] | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const storyRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const story = storyRef.current
    if (!story) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStoryProgress(1)
      return
    }
    const state = { value: 0.08 }
    const tween = gsap.to(state, {
      value: 1,
      ease: 'none',
      onUpdate: () => setStoryProgress(state.value),
      scrollTrigger: {
        trigger: story,
        start: 'top 72%',
        end: 'bottom 38%',
        scrub: 0.5,
      },
    })
    return () => {
      tween.kill()
    }
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    const main = document.querySelector('main')
    const footer = document.querySelector('footer')
    let focusTimer: number | undefined
    if (menuOpen) {
      main?.setAttribute('inert', '')
      footer?.setAttribute('inert', '')
      focusTimer = window.setTimeout(() => mobileMenuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus(), 50)
    } else {
      main?.removeAttribute('inert')
      footer?.removeAttribute('inert')
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!menuOpen) return
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
      if (event.key === 'Tab' && mobileMenuRef.current) {
        const focusable = [menuButtonRef.current, ...mobileMenuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter(Boolean) as HTMLElement[]
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    const desktopQuery = window.matchMedia('(min-width: 761px)')
    const closeAtDesktop = () => {
      if (desktopQuery.matches) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    desktopQuery.addEventListener('change', closeAtDesktop)
    return () => {
      if (focusTimer) window.clearTimeout(focusTimer)
      document.body.classList.remove('menu-open')
      main?.removeAttribute('inert')
      footer?.removeAttribute('inert')
      document.removeEventListener('keydown', onKeyDown)
      desktopQuery.removeEventListener('change', closeAtDesktop)
    }
  }, [menuOpen])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <IntroSequence />

      <header className="site-header">
        <a href="#top" className="site-header__brand" aria-label="Kewell Building Design home"><BrandMark /></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#approach">Approach</a>
          <a href="#drawings">Drawings</a>
          <a href="#about">About</a>
          <a href="#contact" className="nav-cta">Discuss a project <ArrowUpRight size={15} /></a>
        </nav>
        <button ref={menuButtonRef} className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
          <span>{menuOpen ? 'Close' : 'Menu'}</span>{menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <div ref={mobileMenuRef} className={`mobile-menu ${menuOpen ? 'is-open' : ''}`} id="mobile-menu" aria-hidden={!menuOpen} role="dialog" aria-modal="true" aria-label="Site menu">
        <div className="mobile-menu__index"><span>MENU</span><span>JK—001</span></div>
        {['Approach', 'Drawings', 'About', 'Contact'].map((item, index) => (
          <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{item}<ArrowUpRight /></a>
        ))}
        <p>Barrie, Ontario<br />Building design & permit drawings</p>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero__meta meta-label"><span>JORDAN KEWELL</span><span>BARRIE, ONTARIO</span></div>
          <div className="hero__copy">
            <p className="eyebrow"><span /> Building design & drawing support</p>
            <h1>Start with<br />the <em>idea.</em></h1>
            <p className="hero__statement">Leave with the plan.</p>
            <p className="hero__intro">Clear design thinking and detailed drawings for homes that are changing, growing, or just getting started.</p>
            <div className="hero__actions">
              <a className="button button--orange" href="#contact">Discuss your project <ArrowUpRight size={17} /></a>
              <a className="text-link" href="#approach">See how it takes shape <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className="hero__scene">
            <HouseStudy progress={0.82} projectType={projectType} mode="hero" eager />
          </div>
          <div className="hero__side-note" aria-hidden="true"><span>SCROLL TO ASSEMBLE</span><i /></div>
          <div className="hero__number" aria-hidden="true">01</div>
        </section>

        <section className="project-prompt" aria-labelledby="project-prompt-title">
          <div className="section-index"><span>PROJECT STUDY</span><span>01—05</span></div>
          <div className="project-prompt__header">
            <h2 id="project-prompt-title">What are you planning?</h2>
            <p>Choose a starting point. The study will redraw itself around your project.</p>
          </div>
          <ProjectSelector value={projectType} onChange={setProjectType} />
        </section>

        <section className="story" id="approach" ref={storyRef}>
          <div className="story__visual">
            <div className="story__visual-head"><span>FROM IDEA TO BUILT FORM</span><span>{Math.round(storyProgress * 100).toString().padStart(3, '0')}%</span></div>
            <HouseStudy progress={storyProgress} projectType={projectType} mode="story" />
            <div className="story__legend"><span><i className="legend-dot legend-dot--blue" /> Proposed</span><span><i className="legend-dot legend-dot--orange" /> Current layer</span></div>
          </div>
          <div className="story__chapters">
            <div className="story__intro">
              <p className="eyebrow">A clearer way forward</p>
              <h2>A building doesn’t begin as a building.</h2>
              <p>It begins as a set of questions. Jordan turns those questions into decisions—and those decisions into drawings.</p>
            </div>
            {chapters.map((chapter) => (
              <article className="chapter" key={chapter.number}>
                <span className="chapter__number">{chapter.number}</span>
                <div>
                  <p className="eyebrow">{chapter.kicker}</p>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="drawings" id="drawings">
          <div className="section-index section-index--light"><span>THE DRAWING SET</span><span>EXPLODED VIEW</span></div>
          <div className="drawings__lead">
            <p className="eyebrow">More than a good-looking plan</p>
            <h2>Each drawing answers a different question.</h2>
          </div>
          <div className="drawings__body">
            <div className="drawings__model">
              <HouseStudy progress={0.93} projectType={projectType} activeLayer={activeLayer} mode="mini" />
            </div>
            <div className="service-list" onMouseLeave={() => setActiveLayer(null)}>
              {services.map((service) => (
                <button key={service.number} type="button" onMouseEnter={() => setActiveLayer(service.layer)} onFocus={() => setActiveLayer(service.layer)} onClick={() => setActiveLayer(activeLayer === service.layer ? null : service.layer)} className={activeLayer === service.layer ? 'is-active' : ''}>
                  <span>{service.number}</span>
                  <strong>{service.name}</strong>
                  <p>{service.detail}</p>
                  <ArrowRight />
                </button>
              ))}
            </div>
          </div>
          <p className="drawings__note">The exact drawing scope depends on the project and the requirements that apply to it.</p>
        </section>

        <section className="reassurance">
          <div className="section-index"><span>A GOOD PLACE TO START</span><span>NO. 03</span></div>
          <div className="reassurance__title"><span aria-hidden="true">“</span><h2>You do not need to arrive with a finished plan.</h2></div>
          <div className="reassurance__copy">
            <p>Bring the property, the idea and whatever you already have. Jordan can help define the drawing scope and identify the next practical step.</p>
            <a className="text-link text-link--dark" href="#contact">Tell Jordan what you’re thinking <ArrowDown size={16} /></a>
          </div>
        </section>

        <section className="about" id="about">
          <div className="about__sheet">
            <div className="about__monogram"><BrandMark compact light /><span>JK</span></div>
            <div className="about__coords"><span>44.3894° N</span><span>79.6903° W</span></div>
          </div>
          <div className="about__copy">
            <p className="eyebrow">Direct, thoughtful, local</p>
            <h2>The person drawing it should understand why you’re building it.</h2>
            <p>{business.person} is a Barrie-based building designer focused on turning early project ideas into clear, useful drawings. The experience is personal by design: a direct conversation, careful thinking, and documentation that makes the project easier to understand.</p>
            <dl>
              <div><dt>Based in</dt><dd>{business.location}</dd></div>
              <div><dt>Work</dt><dd>Building design & permit drawings</dd></div>
              <div><dt>Start with</dt><dd>Your idea, address & questions</dd></div>
            </dl>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="contact__intro">
            <div className="section-index section-index--light"><span>START A PROJECT</span><span>JK—CONTACT</span></div>
            <p className="eyebrow">The first line is yours</p>
            <h2>What are you thinking about building?</h2>
            <p>Send Jordan the outline. A polished brief is not required.</p>
            <div className="contact__study">
              <HouseStudy progress={1} projectType={projectType} mode="mini" />
            </div>
          </div>
          <InquiryForm projectType={projectType} onProjectTypeChange={setProjectType} />
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__top"><BrandMark light /><a href="#top">Back to top <ArrowUpRight size={15} /></a></div>
        <div className="site-footer__word">KEWELL</div>
        <div className="site-footer__bottom"><span>© {new Date().getFullYear()} Kewell Building Design</span><span>Barrie, Ontario</span><a href="/privacy.html">Privacy</a><span>Site by Lakeside</span></div>
      </footer>
    </>
  )
}

export default App
