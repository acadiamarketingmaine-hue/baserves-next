'use client'

import { useState, useEffect, useRef } from 'react'
import TurnstileWidget from '@/components/TurnstileWidget'
import Link from 'next/link'
import { BriefcaseIcon, HandshakeIcon, ClipboardIcon } from '@/components/Icons'
import { trackLead } from '@/lib/analytics'
import { useBaV2 } from '@/lib/ba-preview'

const topics = [
  { id: 'partnership', label: 'Partnerships & Inquiries', icon: <HandshakeIcon className="w-6 h-6" />, description: 'Explore a management partnership or send a message' },
  { id: 'careers', label: 'Careers', icon: <BriefcaseIcon className="w-6 h-6" />, description: 'Apply for a position with BA Services' },
  { id: 'feedback', label: 'Rest Stop Feedback', icon: <ClipboardIcon className="w-6 h-6" />, description: 'Share feedback about a rest area', href: '/leave-a-review' },
]

const partnerInputLegacy = (hasError: string | undefined) =>
  `w-full min-h-[44px] px-4 py-2.5 pr-12 border rounded-lg text-base transition-colors ${
    hasError
      ? 'border-red-400 ring-2 ring-red-200 focus:ring-red-300 focus:border-red-500'
      : 'border-lake-line focus:ring-2 focus:ring-lake-spruce/30 focus:border-lake-spruce'
  }`

const optionalInputLegacy =
  'w-full min-h-[44px] px-4 py-2.5 border border-lake-line rounded-lg text-base bg-white focus:ring-2 focus:ring-lake-spruce/30 focus:border-lake-spruce'

const partnerInputV2 = (hasError: string | undefined) =>
  `w-full min-h-[48px] px-4 py-3 pr-12 border rounded-none bg-white text-[16px] leading-[1.5] text-[#1c2520] placeholder:text-[#6b756f] transition-colors focus:outline-none ${
    hasError
      ? 'border-[#dc2626] shadow-[inset_0_0_0_1px_#dc2626] focus:border-[#dc2626] focus:shadow-[inset_0_0_0_1px_#dc2626]'
      : 'border-[#cbd5d1] focus:border-[#163822] focus:shadow-[inset_0_0_0_1px_#163822]'
  }`

const optionalInputV2 =
  'w-full min-h-[48px] px-4 py-3 border border-[#cbd5d1] rounded-none bg-white text-[16px] leading-[1.5] text-[#1c2520] placeholder:text-[#6b756f] transition-colors focus:outline-none focus:border-[#163822] focus:shadow-[inset_0_0_0_1px_#163822]'

/** Wraps a missed required field with the crisp vector `!` badge + one-line hint. */
function FieldShell({ error, children }: { error?: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      {error ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
              <path d="M12 5v10" />
              <path d="M12 18.5v.5" />
            </svg>
          </span>
          <p role="alert" className="mt-1.5 text-sm text-red-600">{error}</p>
        </>
      ) : null}
    </div>
  )
}

export default function ContactForm() {
  const v2 = useBaV2()
  const [topic, setTopic] = useState<'partnership' | 'careers'>('partnership')

  // Read topic from URL params on mount without useSearchParams() so the form stays server-rendered
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('topic')
    if (t === 'feedback') {
      window.location.replace('/leave-a-review')
      return
    }
    if (t === 'careers' || t === 'partnership') {
      setTopic(t)
    }
  }, [])
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Partnership form
  const [partnerForm, setPartnerForm] = useState({ name: '', email: '', phone: '', organization: '', propertyType: '', location: '', message: '' })

  // Spam guards (see src/app/api/contact/route.ts). Invisible to real visitors:
  // a honeypot field only a bot will fill, and how long the form was open.
  const [honeypot, setHoneypot] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [partnerError, setPartnerError] = useState('')
  // Missed-field feedback: no native bubbles. On submit we mark every empty
  // required field with a red ring + `!` badge and scroll to the first one.
  const [partnerFieldErrors, setPartnerFieldErrors] = useState<Record<string, string>>({})
  const formOpenedAt = useRef<number>(Date.now())
  useEffect(() => {
    if (topic === 'partnership') formOpenedAt.current = Date.now()
  }, [topic])

  const validatePartnerForm = (): Record<string, string> => {
    const errs: Record<string, string> = {}
    if (!partnerForm.name.trim()) errs['partner-name'] = 'Please enter your full name.'
    if (!partnerForm.email.trim()) errs['partner-email'] = 'Please enter your email so we can reply.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partnerForm.email.trim())) errs['partner-email'] = 'That email address looks incomplete.'
    if (!partnerForm.message.trim()) errs['partner-message'] = 'Please tell us a little about your property or needs.'
    return errs
  }

  const clearPartnerFieldError = (id: string) => {
    setPartnerFieldErrors(prev => {
      if (!prev[id]) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPartnerError('')

    const nextErrors = validatePartnerForm()
    const firstKey = Object.keys(nextErrors)[0]
    if (firstKey) {
      setPartnerFieldErrors(nextErrors)
      const el = document.getElementById(firstKey) as HTMLElement | null
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el.focus({ preventScroll: true })
      }
      return
    }
    setPartnerFieldErrors({})

    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: 'partnership',
          ...partnerForm,
          website: honeypot,
          elapsedMs: Date.now() - formOpenedAt.current,
          turnstileToken,
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setPartnerError(body.error || 'Something went wrong. Please try again, or call (207) 307-7903.')
        setTurnstileReset(n => n + 1)
        return
      }
      // Report the lead to GA4 (and Google Ads when a conversion label exists);
      // the fetch above is the server-confirmed submit, so this never fires on a
      // failed attempt.
      trackLead('partnership')
      setSubmitted(true)
    } catch {
      setPartnerError('Something went wrong. Please try again, or call (207) 307-7903.')
      setTurnstileReset(n => n + 1)
    }
    finally { setSubmitting(false) }
  }


  const partnerInput = v2 ? partnerInputV2 : partnerInputLegacy
  const optionalInput = v2 ? optionalInputV2 : optionalInputLegacy
  const labelClass = v2
    ? 'block text-[13px] font-medium uppercase tracking-[0.06em] text-[#163822] mb-2'
    : 'block text-sm font-medium text-gray-700 mb-1'

  if (submitted) {
    return (
      <div
        className={
          v2
            ? 'rounded-none border border-[#d7ddd9] border-t-2 border-t-[#163822] bg-white px-6 py-14 text-center sm:px-10'
            : 'text-center py-16'
        }
      >
        <div
          className={
            v2
              ? 'mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-none border border-[#163822] bg-[#f5f6f5]'
              : 'w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6'
          }
        >
          <svg
            className={v2 ? 'h-7 w-7 text-[#163822]' : 'w-8 h-8 text-green-600'}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2
          className={
            v2
              ? 'font-lake-serif text-[32px] font-normal leading-tight text-[#163822] mb-3'
              : 'text-2xl font-bold text-gray-900 mb-3'
          }
        >
          Thank you!
        </h2>
        <p className={v2 ? 'text-[16px] leading-[1.6] text-[#4a544e] mb-8' : 'text-gray-600 mb-6'}>
          We&apos;ve received your submission and will be in touch soon.
        </p>
        <button
          onClick={() => { setSubmitted(false); setTopic('partnership') }}
          className={
            v2
              ? 'inline-flex min-h-[52px] items-center justify-center rounded-[5px] border border-[#163822] bg-white px-8 text-[14px] font-semibold uppercase tracking-[0.08em] text-[#163822] transition-colors hover:bg-[#163822] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'
              : 'inline-flex min-h-[56px] items-center justify-center rounded-full border border-lake-ink/40 px-8 text-base font-medium text-lake-ink hover:bg-lake-ink/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'
          }
        >
          Submit Another
        </button>
      </div>
    )
  }

  return (
    <div>
      <h2
        className={
          v2
            ? 'font-lake-serif text-[34px] sm:text-[42px] font-normal leading-[1.1] text-[#163822] mb-4'
            : 'font-lake-serif text-2xl sm:text-3xl text-lake-ink mb-2'
        }
      >
        Send Us a Message
      </h2>
      <p
        className={
          v2
            ? 'border-l-2 border-[#163822] pl-5 text-[17px] leading-[1.6] text-[#1c2520] mb-8 max-w-2xl'
            : 'text-lake-mute mb-6'
        }
      >
        Use the form below for partnership or general inquiries, or switch topics for careers and rest area feedback.
      </p>

      {/* Topic switcher */}
      <div className={v2 ? 'grid sm:grid-cols-3 gap-3 mb-8' : 'grid sm:grid-cols-3 gap-3 mb-8'}>
        {topics.map((t) => {
          const isActive = topic === t.id
          const className = v2
            ? `min-h-[44px] rounded-none p-5 border border-[#d7ddd9] border-t-2 transition-colors text-left group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] ${
                isActive
                  ? 'bg-[#f5f6f5] border-t-[#163822]'
                  : 'bg-white border-t-transparent hover:bg-[#f5f6f5]/60 hover:border-t-[#163822]/45'
              }`
            : `min-h-[44px] rounded-md p-4 border transition-all text-left group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce ${
                isActive
                  ? 'bg-lake-tint border-lake-spruce shadow-sm'
                  : 'bg-white border-lake-line hover:border-lake-spruce/40 hover:shadow-sm'
              }`
          const inner = (
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 shrink-0 ${
                  v2
                    ? isActive
                      ? 'text-[#163822]'
                      : 'text-[#4a544e] group-hover:text-[#163822]'
                    : isActive
                      ? 'text-lake-spruce'
                      : 'text-lake-mute group-hover:text-lake-spruce'
                }`}
              >
                {t.icon}
              </span>
              <div>
                <div
                  className={
                    v2
                      ? `text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                          isActive ? 'text-[#163822]' : 'text-[#1c2520] group-hover:text-[#163822]'
                        }`
                      : 'text-sm font-bold text-gray-900 group-hover:text-lake-spruce transition-colors'
                  }
                >
                  {t.label}
                </div>
                <p className={v2 ? 'text-[13px] leading-[1.45] text-[#4a544e] mt-1' : 'text-xs text-gray-500 mt-0.5'}>
                  {t.description}
                </p>
              </div>
            </div>
          )
          if ('href' in t && t.href) {
            return (
              <Link key={t.id} href={t.href} className={className}>
                {inner}
              </Link>
            )
          }
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTopic(t.id as 'partnership' | 'careers')}
              aria-pressed={isActive}
              className={className}
            >
              {inner}
            </button>
          )
        })}
      </div>

      {/* Careers → link to full application */}
      {topic === 'careers' && (
        <div
          className={
            v2
              ? 'bg-white rounded-none border border-[#d7ddd9] border-t-2 border-t-[#1c2520] p-6 sm:p-10'
              : 'bg-white rounded-md border border-lake-line p-8'
          }
        >
          <h3
            className={
              v2
                ? 'font-lake-serif text-[26px] font-normal leading-snug text-[#163822] mb-3'
                : 'text-xl font-bold text-gray-900 mb-4'
            }
          >
            Employment Application
          </h3>
          <p className={v2 ? 'text-[16px] leading-[1.65] text-[#4a544e] mb-6' : 'text-gray-600 mb-6'}>
            We&apos;re always looking for dedicated people to join our team across recreation areas and DOT rest area facilities nationwide.
          </p>
          <div
            className={
              v2
                ? 'bg-[#f5f6f5] border border-[#d7ddd9] border-l-2 border-l-[#163822] rounded-none p-6 mb-7'
                : 'bg-lake-tint rounded-md p-6 mb-6'
            }
          >
            <h4
              className={
                v2
                  ? 'text-[13px] font-semibold uppercase tracking-[0.08em] text-[#163822] mb-3'
                  : 'font-semibold text-gray-900 mb-3'
              }
            >
              What we offer:
            </h4>
            <ul className={v2 ? 'space-y-2.5 text-[15px] text-[#1c2520]' : 'space-y-2 text-sm text-gray-600'}>
              {['Competitive pay and benefits', 'Positions across 9 states', 'Recreation area and DOT rest area roles', 'Site Attendants, Maintenance Technicians, Area Managers', 'Training and certification programs'].map(item => (
                <li key={item} className="flex items-center">
                  <svg
                    className={v2 ? 'w-4 h-4 mr-2.5 text-[#163822] flex-shrink-0' : 'w-4 h-4 mr-2 text-green-600 flex-shrink-0'}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/careers"
            className={
              v2
                ? 'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[5px] bg-[#163822] px-8 py-3 text-[14px] font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#0f2918] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'
                : 'inline-flex min-h-[56px] items-center gap-2 rounded-full bg-lake-spruce px-8 text-base font-medium text-lake-paper hover:bg-lake-spruce-dark transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'
            }
          >
            Go to Full Application
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
          <p className={v2 ? 'text-[14px] text-[#4a544e] mt-5' : 'text-xs text-gray-500 mt-4'}>
            Or email your resume to{' '}
            <a
              href="mailto:OfficeManager@BAServes.com"
              className={
                v2
                  ? 'font-medium text-[#163822] underline decoration-[#163822] decoration-1 underline-offset-[5px] hover:text-[#0f2918]'
                  : 'text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink'
              }
            >
              OfficeManager@BAServes.com
            </a>
          </p>
        </div>
      )}

      {/* Partnerships form */}
      {topic === 'partnership' && (
        <form
          onSubmit={handlePartnerSubmit}
          noValidate
          data-ba-v2-form={v2 ? '1' : undefined}
          className={
            v2
              ? 'bg-white rounded-none border border-[#d7ddd9] border-t-2 border-t-[#1c2520] p-6 sm:p-10 space-y-6'
              : 'bg-white rounded-md border border-lake-line p-8 space-y-6'
          }
        >
          <p className={v2 ? 'text-[16px] leading-[1.6] text-[#4a544e]' : 'text-gray-600'}>
            Interested in partnering with BA Services for property management? Tell us about your facility.
          </p>
          {/* Honeypot — hidden from people and from screen readers, bots fill it. */}
          <div aria-hidden="true" className="!mt-0 absolute left-[-9999px] top-auto w-px h-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
          </div>
          <div className={v2 ? 'grid sm:grid-cols-2 gap-5' : 'grid sm:grid-cols-2 gap-4'}>
            <div>
              <label htmlFor="partner-name" className={labelClass}>Full Name *</label>
              <FieldShell error={partnerFieldErrors['partner-name']}>
                <input id="partner-name" type="text" autoComplete="name" required aria-invalid={!!partnerFieldErrors['partner-name']} value={partnerForm.name} onChange={e => { setPartnerForm(p => ({ ...p, name: e.target.value })); clearPartnerFieldError('partner-name') }} className={partnerInput(partnerFieldErrors['partner-name'])} />
              </FieldShell>
            </div>
            <div>
              <label htmlFor="partner-organization" className={labelClass}>Organization</label>
              <input id="partner-organization" type="text" autoComplete="organization" value={partnerForm.organization} onChange={e => setPartnerForm(p => ({ ...p, organization: e.target.value }))} className={optionalInput} />
            </div>
            <div>
              <label htmlFor="partner-email" className={labelClass}>Email *</label>
              <FieldShell error={partnerFieldErrors['partner-email']}>
                <input id="partner-email" type="email" autoComplete="email" required aria-invalid={!!partnerFieldErrors['partner-email']} value={partnerForm.email} onChange={e => { setPartnerForm(p => ({ ...p, email: e.target.value })); clearPartnerFieldError('partner-email') }} className={partnerInput(partnerFieldErrors['partner-email'])} />
              </FieldShell>
            </div>
            <div>
              <label htmlFor="partner-phone" className={labelClass}>Phone</label>
              <input id="partner-phone" type="tel" autoComplete="tel" value={partnerForm.phone} onChange={e => setPartnerForm(p => ({ ...p, phone: e.target.value }))} className={optionalInput} />
            </div>
            <div>
              <label htmlFor="partner-property-type" className={labelClass}>Property/Facility Type</label>
              <select id="partner-property-type" value={partnerForm.propertyType} onChange={e => setPartnerForm(p => ({ ...p, propertyType: e.target.value }))} className={optionalInput}>
                <option value="">Select type...</option>
                <option>Campground / Recreation Area</option>
                <option>State / National Park</option>
                <option>DOT Rest Area</option>
                <option>Welcome Center</option>
                <option>Conference / Retreat Center</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="partner-location" className={labelClass}>Location (State/City)</label>
              <input id="partner-location" type="text" value={partnerForm.location} onChange={e => setPartnerForm(p => ({ ...p, location: e.target.value }))} className={optionalInput} />
            </div>
          </div>
          <div>
            <label htmlFor="partner-message" className={labelClass}>Tell us about your needs *</label>
            <FieldShell error={partnerFieldErrors['partner-message']}>
              <textarea id="partner-message" required rows={4} aria-invalid={!!partnerFieldErrors['partner-message']} value={partnerForm.message} onChange={e => { setPartnerForm(p => ({ ...p, message: e.target.value })); clearPartnerFieldError('partner-message') }} placeholder="Describe your property, current challenges, and what you're looking for..." className={partnerInput(partnerFieldErrors['partner-message'])} />
            </FieldShell>
          </div>
          <TurnstileWidget onToken={setTurnstileToken} resetKey={turnstileReset} />
          {partnerError && (
            <p
              role="alert"
              className={
                v2
                  ? 'rounded-none border border-[#dc2626]/30 border-l-2 border-l-[#dc2626] bg-[#fef2f2] p-4 text-sm text-[#991b1b]'
                  : 'rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700'
              }
            >
              {partnerError}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className={
              v2
                ? 'inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center rounded-[5px] bg-[#163822] px-9 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#0f2918] disabled:bg-[#6b756f] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'
                : 'inline-flex min-h-[56px] items-center justify-center rounded-full bg-lake-spruce px-8 text-base font-medium text-lake-paper hover:bg-lake-spruce-dark transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'
            }
          >
            {submitting ? 'Sending...' : 'Submit Partnership Inquiry'}
          </button>
        </form>
      )}
    </div>
  )
}
