'use client'

import { useEffect, useRef, useState } from 'react'
import TurnstileWidget from '@/components/TurnstileWidget'
import CalendarDateField from '@/components/ui/CalendarDateField'
import { RECREATION_SITES } from '@/data/managers'
import { useBaV2 } from '@/lib/ba-preview'

interface Employer {
  employerName: string
  supervisorName: string
  address: string
  cityStateZip: string
  jobDuties: string
  reasonForLeaving: string
  datesFrom: string
  datesTo: string
}

interface Reference {
  name: string
  address: string
  cityStateZip: string
  phone: string
  email: string
  relationship: string
}

const emptyEmployer: Employer = {
  employerName: '', supervisorName: '', address: '', cityStateZip: '',
  jobDuties: '', reasonForLeaving: '', datesFrom: '', datesTo: '',
}

const emptyReference: Reference = {
  name: '', address: '', cityStateZip: '', phone: '', email: '', relationship: '',
}

export default function EmploymentApplicationForm() {
  const v2 = useBaV2()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  // Applicant Information
  const [fullName, setFullName] = useState('')
  const [homeAddress, setHomeAddress] = useState('')
  const [cityStateZip, setCityStateZip] = useState('')
  const [yearsAtAddress, setYearsAtAddress] = useState('')
  const [mobilePhone, setMobilePhone] = useState('')
  const [emailAddress, setEmailAddress] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [driversLicense, setDriversLicense] = useState('')
  const [drivingRecordConsent, setDrivingRecordConsent] = useState(false)
  const [shirtSize, setShirtSize] = useState('')
  const [vestSize, setVestSize] = useState('')
  const [jacketSize, setJacketSize] = useState('')

  // Emergency Contact
  const [emergencyFullName, setEmergencyFullName] = useState('')
  const [emergencyRelationship, setEmergencyRelationship] = useState('')
  const [emergencyAddress, setEmergencyAddress] = useState('')
  const [emergencyCityStateZip, setEmergencyCityStateZip] = useState('')
  const [emergencyMobilePhone, setEmergencyMobilePhone] = useState('')
  const [emergencyHomePhone, setEmergencyHomePhone] = useState('')

  // Job / Position
  const [siteApplyingTo, setSiteApplyingTo] = useState('')
  const [positionApplyingFor, setPositionApplyingFor] = useState('')
  const [fullOrPartTime, setFullOrPartTime] = useState('')
  const [salaryDesired, setSalaryDesired] = useState('')
  const [salaryPer, setSalaryPer] = useState('Hour')
  const [referredBy, setReferredBy] = useState('')
  const [howGetToWork, setHowGetToWork] = useState('')
  const [willingToWorkAnyShift, setWillingToWorkAnyShift] = useState('')
  const [availableForOvertime, setAvailableForOvertime] = useState('')
  const [whenCanStart, setWhenCanStart] = useState('')
  const [convictedOfFelony, setConvictedOfFelony] = useState('')
  const [convictionDetails, setConvictionDetails] = useState('')
  const [convictionDate, setConvictionDate] = useState('')
  const [convictionCityState, setConvictionCityState] = useState('')

  // Employment History (3 slots)
  const [employers, setEmployers] = useState<Employer[]>([
    { ...emptyEmployer }, { ...emptyEmployer }, { ...emptyEmployer },
  ])

  // References (2 slots)
  const [references, setReferences] = useState<Reference[]>([
    { ...emptyReference }, { ...emptyReference },
  ])

  // Additional Info
  const [additionalInfo, setAdditionalInfo] = useState('')

  // Certification
  const [certificationAgreed, setCertificationAgreed] = useState(false)
  const [signatureName, setSignatureName] = useState('')
  const [signatureDate, setSignatureDate] = useState('')

  const updateEmployer = (index: number, field: keyof Employer, value: string) => {
    setEmployers(prev => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      return updated
    })
  }

  const updateReference = (index: number, field: keyof Reference, value: string) => {
    setReferences(prev => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      return updated
    })
  }

  // Bot protection (src/lib/form-guard.ts): a honeypot only a bot fills, how
  // long the form was open, and Cloudflare's Turnstile check.
  const [honeypot, setHoneypot] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const formOpenedAt = useRef<number>(Date.now())

  // Pre-fill position when an applicant clicks "Apply Now" on a specific role above.
  useEffect(() => {
    const syncPositionFromUrl = () => {
      const params = new URLSearchParams(window.location.search)
      const pos = params.get('position')
      if (pos) setPositionApplyingFor(pos)
    }
    syncPositionFromUrl()
    window.addEventListener('popstate', syncPositionFromUrl)
    window.addEventListener('hashchange', syncPositionFromUrl)
    return () => {
      window.removeEventListener('popstate', syncPositionFromUrl)
      window.removeEventListener('hashchange', syncPositionFromUrl)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // noValidate + scroll to the first missed field: a 45-question application
    // must never "do nothing" on submit, and native bubbles are unreliable here.
    const form = e.currentTarget as HTMLFormElement
    form.querySelectorAll('.field-miss').forEach((el) => {
      el.classList.remove('field-miss')
      el.removeAttribute('aria-invalid')
    })
    if (!form.checkValidity()) {
      const invalidFields = Array.from(form.querySelectorAll(':invalid')) as HTMLElement[]
      invalidFields.forEach((el) => {
        el.classList.add('field-miss')
        el.setAttribute('aria-invalid', 'true')
      })
      const first = invalidFields[0] ?? null
      const count = invalidFields.length
      setError(
        count === 1
          ? '1 required field still needs an answer. We\u2019ve highlighted it for you.'
          : `${count} required fields still need an answer. We\u2019ve highlighted them and scrolled to the first one.`,
      )
      if (first) {
        first.scrollIntoView({ behavior: 'smooth', block: 'center' })
        first.focus({ preventScroll: true })
      }
      return
    }
    setSubmitting(true)

    try {
      const response = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName, homeAddress, cityStateZip, yearsAtAddress, mobilePhone, emailAddress,
          dateOfBirth, driversLicense, drivingRecordConsent, shirtSize, vestSize, jacketSize,
          emergencyFullName, emergencyRelationship, emergencyAddress, emergencyCityStateZip,
          emergencyMobilePhone, emergencyHomePhone,
          siteApplyingTo, positionApplyingFor, fullOrPartTime, salaryDesired, salaryPer, referredBy,
          howGetToWork, willingToWorkAnyShift, availableForOvertime, whenCanStart,
          convictedOfFelony, convictionDetails, convictionDate, convictionCityState,
          employers: employers.filter(e => e.employerName),
          references: references.filter(r => r.name),
          additionalInfo, certificationAgreed, signatureName, signatureDate,
          website: honeypot,
          elapsedMs: Date.now() - formOpenedAt.current,
          turnstileToken,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Failed to submit')
      }

      setSubmitted(true)
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
      setTurnstileReset(n => n + 1)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className={v2 ? 'py-12 text-center' : 'text-center py-12'}>
        <div
          className={
            v2
              ? 'mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-none border border-[#163822] bg-[#f5f6f5]'
              : 'w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4'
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
        <h3
          className={
            v2
              ? 'font-lake-serif text-[28px] font-normal text-[#163822] mb-2'
              : 'text-2xl font-semibold text-gray-900 mb-2'
          }
        >
          Application Submitted
        </h3>
        <p className={v2 ? 'text-[16px] leading-[1.6] text-[#4a544e]' : 'text-gray-600'}>
          Thank you for your interest in BA Services. We will review your application and be in touch.
        </p>
      </div>
    )
  }

  const inputClass = v2
    ? 'w-full min-h-[48px] px-4 py-3 border border-[#cbd5d1] rounded-none bg-white text-[16px] leading-[1.5] text-[#1c2520] placeholder:text-[#6b756f] transition-colors focus:outline-none focus:border-[#163822] focus:shadow-[inset_0_0_0_1px_#163822]'
    : 'w-full px-3 py-2.5 border border-lake-line rounded-lg focus:ring-2 focus:ring-lake-spruce focus:border-lake-spruce text-base md:text-sm'
  const labelClass = v2
    ? 'block text-[13px] font-medium uppercase tracking-[0.06em] text-[#163822] mb-2'
    : 'block text-sm font-medium text-lake-ink mb-1'
  const firstSectionClass = v2 ? '!mt-0 border-t border-[#1c2520] pt-6' : ''
  const sectionClass = v2 ? 'border-t border-[#1c2520] pt-8 mt-10' : 'border-t-2 border-lake-line pt-6 mt-8'
  const sectionHeadingClass = v2
    ? 'font-lake-serif text-[24px] md:text-[28px] font-normal leading-[1.2] text-[#163822] mb-2'
    : 'text-xl font-bold text-gray-900 mb-1'
  const sectionHeadingTightClass = v2
    ? 'font-lake-serif text-[24px] md:text-[28px] font-normal leading-[1.2] text-[#163822] mb-5'
    : 'text-xl font-bold text-gray-900 mb-4'
  const sectionSubClass = v2 ? 'text-[15px] leading-[1.6] text-[#4a544e] mb-6' : 'text-sm text-gray-500 mb-4'
  const gridClass = v2 ? 'grid grid-cols-1 md:grid-cols-2 gap-5' : 'grid grid-cols-1 md:grid-cols-2 gap-4'
  const subGroupDividerClass = v2 ? 'mt-8 pt-7 border-t border-[#d7ddd9]' : 'mt-6 pt-6 border-t border-gray-200'
  const subGroupHeadingClass = v2
    ? 'border-l-2 border-[#163822] pl-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#1c2520] mb-5'
    : 'font-semibold text-gray-700 mb-3'
  const checkboxLabelClass = v2
    ? 'flex items-start gap-3.5 min-h-[44px] py-1.5 text-[15px] leading-[1.6] text-[#1c2520] cursor-pointer'
    : 'flex items-start gap-2 text-sm text-gray-700'
  const checkboxInputClass = v2
    ? 'mt-1 h-5 w-5 shrink-0 rounded-none border border-[#cbd5d1] accent-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'
    : 'mt-1 rounded-lg border-gray-300'

  const clearMiss = (e: React.FormEvent<HTMLFormElement>) => {
    const el = e.target as HTMLElement
    el.classList.remove('field-miss')
    el.removeAttribute('aria-invalid')
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-ba-v2-form={v2 ? '1' : undefined}
      onInput={clearMiss}
      onChange={clearMiss}
      className={v2 ? 'space-y-9' : 'space-y-8'}
    >
      {/* Honeypot: hidden from people and from screen readers; bots fill it. */}
      <div aria-hidden="true" className="!mt-0 absolute left-[-9999px] top-auto w-px h-px overflow-hidden">
        <label htmlFor="app-website">Website</label>
        <input id="app-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
      </div>
      {/* Applicant Information */}
      <div className={firstSectionClass}>
        <h3 className={sectionHeadingTightClass}>Applicant Information</h3>
        <div className={gridClass}>
          <div className="md:col-span-2">
            <label htmlFor="app-f1" className={labelClass}>Full Name <span className="text-red-600">*</span></label>
            <input id="app-f1" autoComplete="name" type="text" required value={fullName} onChange={e => setFullName(e.target.value)} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="app-f2" className={labelClass}>Home Address</label>
            <input id="app-f2" autoComplete="street-address" type="text" value={homeAddress} onChange={e => setHomeAddress(e.target.value)} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="app-f3" className={labelClass}>City, State & Zip</label>
            <input id="app-f3" type="text" value={cityStateZip} onChange={e => setCityStateZip(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f4" className={labelClass}>Number of Years at This Address</label>
            <input id="app-f4" type="text" value={yearsAtAddress} onChange={e => setYearsAtAddress(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f5" className={labelClass}>Mobile Phone <span className="text-red-600">*</span></label>
            <input id="app-f5" autoComplete="tel" type="tel" required value={mobilePhone} onChange={e => setMobilePhone(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f6" className={labelClass}>Email Address <span className="text-red-600">*</span></label>
            <input id="app-f6" autoComplete="email" type="email" required value={emailAddress} onChange={e => setEmailAddress(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f7" className={labelClass}>Date of Birth</label>
            {v2 ? (
              <CalendarDateField
                id="app-f7"
                ariaLabel="Date of Birth"
                value={dateOfBirth}
                onChange={setDateOfBirth}
                yearDropdown
                yearMin={1935}
                yearMax={new Date().getFullYear()}
                allowClear
                placeholder="Select date of birth"
              />
            ) : (
              <input id="app-f7" autoComplete="bday" type="date" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} className={inputClass} />
            )}
          </div>
          <div className="md:col-span-2">
            <label htmlFor="app-f8" className={labelClass}>Driver&apos;s License (State & Number)</label>
            <input id="app-f8" type="text" value={driversLicense} onChange={e => setDriversLicense(e.target.value)} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label className={checkboxLabelClass}>
              <input
                type="checkbox"
                checked={drivingRecordConsent}
                onChange={e => setDrivingRecordConsent(e.target.checked)}
                className={checkboxInputClass}
              />
              <span>
                If part of your job will include driving on company business (in your vehicle or a company owned vehicle),
                BAS will pull your driving record from our secure investigation company PSI and share with our insurance
                provider prior to making you a job offer. I agree to this.
              </span>
            </label>
          </div>
          <div>
            <label htmlFor="app-f9" className={labelClass}>Shirt Size</label>
            <input id="app-f9" type="text" value={shirtSize} onChange={e => setShirtSize(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f10" className={labelClass}>Vest Size</label>
            <input id="app-f10" type="text" value={vestSize} onChange={e => setVestSize(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f11" className={labelClass}>Jacket Size</label>
            <input id="app-f11" type="text" value={jacketSize} onChange={e => setJacketSize(e.target.value)} className={inputClass} />
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className={sectionClass}>
        <h3 className={sectionHeadingClass}>Emergency Contact</h3>
        <p className={sectionSubClass}>Whom should be contacted in the event of an emergency?</p>
        <div className={gridClass}>
          <div className="md:col-span-2">
            <label htmlFor="app-f12" className={labelClass}>Full Name</label>
            <input id="app-f12" autoComplete="off" type="text" value={emergencyFullName} onChange={e => setEmergencyFullName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f13" className={labelClass}>Relationship to You</label>
            <input id="app-f13" autoComplete="off" type="text" value={emergencyRelationship} onChange={e => setEmergencyRelationship(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f14" className={labelClass}>Address</label>
            <input id="app-f14" autoComplete="off" type="text" value={emergencyAddress} onChange={e => setEmergencyAddress(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f15" className={labelClass}>City, State & Zip</label>
            <input id="app-f15" autoComplete="off" type="text" value={emergencyCityStateZip} onChange={e => setEmergencyCityStateZip(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f16" className={labelClass}>Mobile Phone</label>
            <input id="app-f16" autoComplete="off" type="tel" value={emergencyMobilePhone} onChange={e => setEmergencyMobilePhone(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f17" className={labelClass}>Home Phone</label>
            <input id="app-f17" autoComplete="off" type="tel" value={emergencyHomePhone} onChange={e => setEmergencyHomePhone(e.target.value)} className={inputClass} />
          </div>
        </div>
      </div>

      {/* Job / Position Information */}
      <div className={sectionClass}>
        <h3 className={sectionHeadingTightClass}>Job / Position Information</h3>
        <div className={gridClass}>
          <div className="md:col-span-2">
            <label htmlFor="app-f18" className={labelClass}>Location Applying To</label>
            <select id="app-f18" value={siteApplyingTo} onChange={e => setSiteApplyingTo(e.target.value)} className={inputClass}>
              <option value="">Select a location</option>
              {RECREATION_SITES.map(({ label }) => (
                <option key={label} value={label}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="app-f19" className={labelClass}>Job / Position Applying For</label>
            <input id="app-f19" type="text" value={positionApplyingFor} onChange={e => setPositionApplyingFor(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f20" className={labelClass}>Full or Part-Time</label>
            <select id="app-f20" value={fullOrPartTime} onChange={e => setFullOrPartTime(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Either">Either</option>
            </select>
          </div>
          <div>
            <label htmlFor="app-salary" className={labelClass}>Salary Desired</label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <span className={v2 ? 'absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a544e] text-base' : 'absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm'}>$</span>
                <input id="app-salary" type="text" value={salaryDesired} onChange={e => setSalaryDesired(e.target.value)} className={v2 ? `${inputClass} pl-8` : `${inputClass} pl-7`} />
              </div>
              <select aria-label="Salary period" value={salaryPer} onChange={e => setSalaryPer(e.target.value)} className={v2 ? `${inputClass.replace(/^w-full\s+/, '')} w-32 sm:w-36 shrink-0` : `${inputClass} w-28`}>
                <option value="Hour">Per Hour</option>
                <option value="Week">Per Week</option>
                <option value="Month">Per Month</option>
                <option value="Year">Per Year</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="app-f21" className={labelClass}>Who Referred You to BA Services?</label>
            <input id="app-f21" type="text" value={referredBy} onChange={e => setReferredBy(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f22" className={labelClass}>How Will You Get to Work?</label>
            <input id="app-f22" type="text" value={howGetToWork} onChange={e => setHowGetToWork(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="app-f23" className={labelClass}>Willing to Work Any Shift, Including Nights & Weekends?</label>
            <select id="app-f23" value={willingToWorkAnyShift} onChange={e => setWillingToWorkAnyShift(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
          <div>
            <label htmlFor="app-f24" className={labelClass}>Available to Work Overtime?</label>
            <select id="app-f24" value={availableForOvertime} onChange={e => setAvailableForOvertime(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
              <option value="N/A">N/A</option>
            </select>
          </div>
          <div>
            <label htmlFor="app-f25" className={labelClass}>If Offered Employment, When Can You Start?</label>
            <input id="app-f25" type="text" value={whenCanStart} onChange={e => setWhenCanStart(e.target.value)} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="app-f26" className={labelClass}>Have You Ever Been Convicted of a Felony or Misdemeanor? *</label>
            <select id="app-f26" value={convictedOfFelony} onChange={e => setConvictedOfFelony(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <p className={v2 ? 'text-[15px] leading-[24px] text-[#4a544e] mt-2' : 'text-xs text-gray-500 mt-1'}>
              * The existence of a criminal record does not constitute an automatic bar to employment unless relevant to the type of employment.
            </p>
          </div>
          {convictedOfFelony === 'Yes' && (
            <>
              <div className="md:col-span-2">
                <label htmlFor="app-f27" className={labelClass}>If Yes, What Were You Convicted Of?</label>
                <input id="app-f27" type="text" value={convictionDetails} onChange={e => setConvictionDetails(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="app-f28" className={labelClass}>Date of Conviction</label>
                <input id="app-f28" type="text" value={convictionDate} onChange={e => setConvictionDate(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="app-f29" className={labelClass}>City and State of Conviction</label>
                <input id="app-f29" type="text" value={convictionCityState} onChange={e => setConvictionCityState(e.target.value)} className={inputClass} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Employment History */}
      <div className={sectionClass}>
        <h3 className={sectionHeadingClass}>Employment History</h3>
        <p className={sectionSubClass}>
          List your current or most recent employment first. Please list all jobs (including self-employment and military service)
          which you have held, beginning with the most recent, and list and explain any gaps in employment.
        </p>
        {employers.map((emp, index) => (
          <div key={index} className={index > 0 ? subGroupDividerClass : ''}>
            <h4 className={subGroupHeadingClass}>Employer {index + 1}</h4>
            <div className={gridClass}>
              <div>
                <label htmlFor={`app-f30-${index}`} className={labelClass}>Employer Name</label>
                <input id={`app-f30-${index}`} autoComplete="off" type="text" value={emp.employerName} onChange={e => updateEmployer(index, 'employerName', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f31-${index}`} className={labelClass}>Supervisor&apos;s Name</label>
                <input id={`app-f31-${index}`} autoComplete="off" type="text" value={emp.supervisorName} onChange={e => updateEmployer(index, 'supervisorName', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f32-${index}`} className={labelClass}>Address</label>
                <input id={`app-f32-${index}`} autoComplete="off" type="text" value={emp.address} onChange={e => updateEmployer(index, 'address', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f33-${index}`} className={labelClass}>City, State & Zip</label>
                <input id={`app-f33-${index}`} autoComplete="off" type="text" value={emp.cityStateZip} onChange={e => updateEmployer(index, 'cityStateZip', e.target.value)} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor={`app-f34-${index}`} className={labelClass}>Job Duties</label>
                <input id={`app-f34-${index}`} autoComplete="off" type="text" value={emp.jobDuties} onChange={e => updateEmployer(index, 'jobDuties', e.target.value)} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor={`app-f35-${index}`} className={labelClass}>Reason for Leaving</label>
                <input id={`app-f35-${index}`} autoComplete="off" type="text" value={emp.reasonForLeaving} onChange={e => updateEmployer(index, 'reasonForLeaving', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f36-${index}`} className={labelClass}>Dates of Employment - From (Month / Year)</label>
                <input id={`app-f36-${index}`} autoComplete="off" type="text" placeholder="e.g. 01/2024" value={emp.datesFrom} onChange={e => updateEmployer(index, 'datesFrom', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f37-${index}`} className={labelClass}>Dates of Employment - To (Month / Year)</label>
                <input id={`app-f37-${index}`} autoComplete="off" type="text" placeholder="e.g. 12/2025" value={emp.datesTo} onChange={e => updateEmployer(index, 'datesTo', e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* References */}
      <div className={sectionClass}>
        <h3 className={sectionHeadingClass}>References</h3>
        <p className={sectionSubClass}>
          List any two non-relatives who would be willing to provide a reference for you.
        </p>
        {references.map((ref, index) => (
          <div key={index} className={index > 0 ? subGroupDividerClass : ''}>
            <h4 className={subGroupHeadingClass}>Reference {index + 1}</h4>
            <div className={gridClass}>
              <div>
                <label htmlFor={`app-f38-${index}`} className={labelClass}>Name</label>
                <input id={`app-f38-${index}`} autoComplete="off" type="text" value={ref.name} onChange={e => updateReference(index, 'name', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f39-${index}`} className={labelClass}>Relationship</label>
                <input id={`app-f39-${index}`} autoComplete="off" type="text" value={ref.relationship} onChange={e => updateReference(index, 'relationship', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f40-${index}`} className={labelClass}>Address</label>
                <input id={`app-f40-${index}`} autoComplete="off" type="text" value={ref.address} onChange={e => updateReference(index, 'address', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f41-${index}`} className={labelClass}>City, State & Zip</label>
                <input id={`app-f41-${index}`} autoComplete="off" type="text" value={ref.cityStateZip} onChange={e => updateReference(index, 'cityStateZip', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f42-${index}`} className={labelClass}>Phone</label>
                <input id={`app-f42-${index}`} autoComplete="off" type="tel" value={ref.phone} onChange={e => updateReference(index, 'phone', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor={`app-f43-${index}`} className={labelClass}>Email</label>
                <input id={`app-f43-${index}`} autoComplete="off" type="email" value={ref.email} onChange={e => updateReference(index, 'email', e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Information */}
      <div className={sectionClass}>
        <h3 className={sectionHeadingClass}>Additional Information</h3>
        <p className={sectionSubClass}>
          Please provide any other information that you believe should be considered, including whether you are bound by any agreement with any current employer.
        </p>
        <textarea
          aria-label="Additional information"
          rows={4}
          value={additionalInfo}
          onChange={e => setAdditionalInfo(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Certification */}
      <div className={sectionClass}>
        <h3 className={sectionHeadingTightClass}>Certification</h3>
        <div
          className={
            v2
              ? 'bg-[#f5f6f5] border border-[#d7ddd9] border-l-2 border-l-[#163822] rounded-none p-5 md:p-6 mb-6 text-[15px] leading-[24px] md:text-[16px] md:leading-[26px] text-[#1c2520] space-y-3'
              : 'bg-gray-50 rounded-lg p-4 mb-4 text-sm text-gray-700 space-y-3'
          }
        >
          <p>
            I certify that the information provided on this application is truthful and accurate. I understand that
            providing false or misleading information will be the basis for rejection of my application, or if
            employment commences, immediate termination.
          </p>
          <p>
            I authorize BA Services, Inc. to contact former employers and educational organizations regarding my
            employment and education. I authorize former employers and organizations to communicate information
            fully and freely regarding my previous employment, attendance, and grades. I authorize those persons
            designated as references to communicate information fully, and freely regarding my previous employment
            and education.
          </p>
          <p>
            If an employment relationship is created, I understand that unless I am offered a specific written
            contract of employment signed on behalf of the organization by its General Manager, the employment
            relationship will be &ldquo;at-will&rdquo;. In other words, the relationship will be entirely voluntary in nature,
            and either I or my employer will be able to terminate the employment relationship at any time and
            without cause.
          </p>
        </div>
        <div className={v2 ? 'space-y-5' : 'space-y-4'}>
          <label className={checkboxLabelClass}>
            <input
              type="checkbox"
              required
              checked={certificationAgreed}
              onChange={e => setCertificationAgreed(e.target.checked)}
              className={checkboxInputClass}
            />
            <span className="font-semibold">
              I have carefully read the above certification and understand and agree to its terms. <span className="text-red-600">*</span>
            </span>
          </label>
          <div className={gridClass}>
            <div>
              <label htmlFor="app-f44" className={labelClass}>Signature (Type Your Full Name) <span className="text-red-600">*</span></label>
              <input id="app-f44" autoComplete="name" type="text" required value={signatureName} onChange={e => setSignatureName(e.target.value)} className={`${inputClass} italic`} />
            </div>
            <div>
              <label htmlFor="app-f45" className={labelClass}>Date <span className="text-red-600">*</span></label>
              {v2 ? (
                <CalendarDateField
                  id="app-f45"
                  ariaLabel="Signature date"
                  required
                  value={signatureDate}
                  onChange={setSignatureDate}
                  placeholder="Select date"
                />
              ) : (
                <input id="app-f45" type="date" required value={signatureDate} onChange={e => setSignatureDate(e.target.value)} className={inputClass} />
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className={
            v2
              ? 'flex items-start gap-3 bg-[#fef2f2] border border-[#dc2626]/30 border-l-2 border-l-[#dc2626] text-[#991b1b] rounded-none p-4 text-[14px] leading-[1.5]'
              : 'flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 text-sm'
          }
        >
          <span
            aria-hidden="true"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-white"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
              <path d="M7.25 3.5a.75.75 0 0 1 1.5 0v5a.75.75 0 0 1-1.5 0v-5ZM8 12.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
            </svg>
          </span>
          <span>{error}</span>
        </div>
      )}

      <div className="pt-4 space-y-5">
        <TurnstileWidget onToken={setTurnstileToken} resetKey={turnstileReset} />
        <button
          type="submit"
          disabled={submitting}
          className={
            v2
              ? 'w-full sm:w-auto inline-flex min-h-[52px] items-center justify-center rounded-none bg-[#163822] px-10 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#0f2918] disabled:bg-[#6b756f] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'
              : 'w-full md:w-auto min-h-[56px] px-8 py-3 rounded-full bg-lake-spruce text-lake-paper hover:bg-lake-spruce-dark disabled:bg-gray-400 font-semibold text-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'
          }
        >
          {submitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </form>
  )
}
