import { useEffect, useState } from 'react'
import { BrandMark } from './BrandMark'

export function IntroSequence() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    return sessionStorage.getItem('kewell-intro-seen') !== 'true'
  })

  useEffect(() => {
    if (!visible) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('kewell-intro-seen', 'true')
      setVisible(false)
    }, reduced ? 150 : 1900)
    return () => window.clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  return (
    <div className="intro" role="status" aria-label="Opening Kewell Building Design">
      <button className="intro__skip" type="button" onClick={() => setVisible(false)}>
        Skip intro
      </button>
      <div className="intro__grid" aria-hidden="true" />
      <div className="intro__measure intro__measure--x" aria-hidden="true"><span>5 400</span></div>
      <div className="intro__measure intro__measure--y" aria-hidden="true"><span>3 200</span></div>
      <div className="intro__mark">
        <BrandMark />
      </div>
      <p className="intro__note">A project begins with a line.</p>
    </div>
  )
}
