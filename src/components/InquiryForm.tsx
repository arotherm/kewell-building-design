import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ProjectType } from '../config/business'
import { projectTypes } from '../config/business'

type InquiryFormProps = {
  projectType: ProjectType
  onProjectTypeChange: (type: ProjectType) => void
}

function encode(data: FormData) {
  return new URLSearchParams(Array.from(data.entries()) as [string, string][]).toString()
}

export function InquiryForm({ projectType, onProjectTypeChange }: InquiryFormProps) {
  const [step, setStep] = useState(1)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [location, setLocation] = useState('')
  const [details, setDetails] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encode(form),
      })
      if (!response.ok) throw new Error('Submission failed')
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="form-success" role="status">
        <span><Check size={22} /></span>
        <p className="eyebrow">Project sent</p>
        <h3>Jordan has the starting point.</h3>
        <p>Thanks for sharing the idea. Jordan can follow up using the contact details you provided.</p>
      </div>
    )
  }

  return (
    <form className="inquiry-form" name="project-inquiry" method="POST" data-netlify="true" onSubmit={handleSubmit}>
      <input type="hidden" name="form-name" value="project-inquiry" />
      <input type="hidden" name="projectType" value={projectType} />
      <input type="hidden" name="location" value={location} />
      <input type="hidden" name="projectDetails" value={details} />
      <p className="hidden-field" aria-hidden="true">
        <label>Don’t fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
      </p>

      <div className="form-progress" aria-label={`Step ${step} of 3`}>
        <span>{String(step).padStart(2, '0')}</span>
        <div><i style={{ width: `${(step / 3) * 100}%` }} /></div>
        <span>03</span>
      </div>

      {step === 1 && (
        <fieldset className="form-step">
          <legend>What are you thinking about?</legend>
          <p>Choose the closest fit. It does not need to be fully figured out.</p>
          <div className="form-options">
            {projectTypes.map((type) => (
              <label key={type} className={projectType === type ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="projectType"
                  value={type}
                  checked={projectType === type}
                  onChange={() => onProjectTypeChange(type)}
                />
                <span>{type}</span>
                <i>{projectType === type ? 'Selected' : 'Choose'}</i>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="form-step">
          <legend>Give Jordan the outline.</legend>
          <p>A location and a few plain-language details are enough to start.</p>
          <label className="text-field">
            <span>Project location</span>
            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or municipality" required />
          </label>
          <label className="text-field">
            <span>What would you like to change or build?</span>
            <textarea value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Tell Jordan what you know so far…" rows={5} required />
          </label>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="form-step form-step--contact">
          <legend>Where should Jordan reply?</legend>
          <p>No account, no sales funnel. Just a direct project conversation.</p>
          <div className="field-row">
            <label className="text-field"><span>Name</span><input name="name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label>
            <label className="text-field"><span>Phone <i>(optional)</i></span><input type="tel" name="phone" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" /></label>
          </div>
          <label className="text-field"><span>Email</span><input type="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
          {status === 'error' && <p className="form-error" role="alert">That did not send. Please check your connection and try once more.</p>}
        </fieldset>
      )}

      <div className="form-actions">
        {step > 1 ? (
          <button type="button" className="button button--quiet" onClick={() => setStep(step - 1)}><ChevronLeft size={17} /> Back</button>
        ) : <span />}
        {step < 3 ? (
          <button type="button" className="button button--ink" onClick={() => setStep(step + 1)} disabled={step === 2 && (!location.trim() || !details.trim())}>
            Next <ChevronRight size={17} />
          </button>
        ) : (
          <button type="submit" className="button button--orange" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send Jordan the project'} <ArrowUpRight size={17} />
          </button>
        )}
      </div>
    </form>
  )
}
