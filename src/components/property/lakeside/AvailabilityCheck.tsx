'use client'

import { useId, useState } from 'react'
import Arrow from './Arrow'
import {
  bookingFormTarget,
  bookingUrlFor,
  nightsBetween,
  todayISO,
} from '@/lib/booking'
import { pillPrimary, telHref } from './styles'

function isCorporatePhone(phone?: string): boolean {
  return Boolean(phone && phone.replace(/\D/g, '').endsWith('2073077903'))
}

export interface AvailabilityCheckProps {
  /** The page's real booking destination (its location path is the prefill). */
  bookingUrl: string
  /** Display phone number; the fallback always dials the E.164 company line. */
  phone?: string
  /** Place name used in the fieldset legend, e.g. "Meramec State Park". */
  place: string
  className?: string
}

const fieldLabel = 'mb-1.5 block text-[13px] font-medium tracking-wide text-lake-mute'
const fieldInput =
  'h-12 w-full rounded-md border border-lake-line bg-white px-3 text-[15px] text-lake-ink outline-none transition-colors focus:border-lake-spruce focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lake-spruce'

/**
 * Inline stay picker: arrival, departure and party size.
 *
 * It is a real GET form pointed at the booking platform's own page, using the
 * field names that platform reads (checkIn/checkOut/guests on
 * escape.baserves.com, arrivalDate on Recreation.gov, start_date/end_date on
 * FareHarbor), so the dates land in its availability search. Nothing here
 * checks availability itself, and the form still submits with JavaScript off.
 * Destinations that take no such parameters get a plain link instead.
 */
export default function AvailabilityCheck({ bookingUrl, phone, place, className = '' }: AvailabilityCheckProps) {
  const id = useId()
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('')
  const [touched, setTouched] = useState(false)

  const reversed = Boolean(checkIn && checkOut && checkOut <= checkIn)
  const target = bookingFormTarget(bookingUrl)
  const nights = reversed ? 0 : nightsBetween(checkIn, checkOut)
  const linkHref = bookingUrlFor(bookingUrl, {
    checkIn: checkIn || undefined,
    checkOut: reversed ? undefined : checkOut || undefined,
    guests: guests ? Number(guests) : undefined,
  })

  const fields = (
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <div>
        <label htmlFor={`${id}-in`} className={fieldLabel}>
          Arrival
        </label>
        <input
          id={`${id}-in`}
          type="date"
          name={target?.checkInName}
          value={checkIn}
          min={todayISO()}
          onChange={(e) => {
            setCheckIn(e.target.value)
            setTouched(true)
          }}
          className={fieldInput}
        />
      </div>
      <div>
        <label htmlFor={`${id}-out`} className={fieldLabel}>
          Departure
        </label>
        <input
          id={`${id}-out`}
          type="date"
          name={target?.checkOutName}
          value={checkOut}
          min={checkIn || todayISO()}
          aria-invalid={reversed ? true : undefined}
          aria-describedby={reversed ? `${id}-err` : undefined}
          onChange={(e) => {
            setCheckOut(e.target.value)
            setTouched(true)
          }}
          className={fieldInput}
        />
      </div>
      <div>
        <label htmlFor={`${id}-guests`} className={fieldLabel}>
          Party size
        </label>
        <select
          id={`${id}-guests`}
          name={target?.guestsName}
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className={fieldInput}
        >
          <option value="">Select</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'guest' : 'guests'}
            </option>
          ))}
          <option value="9">9 or more</option>
        </select>
      </div>
    </div>
  )

  const legend = (
    <legend className="font-lake-serif text-[22px] leading-tight text-lake-ink md:text-[26px]">
      Check dates for {place}
    </legend>
  )

  const error = touched && reversed && (
    <p id={`${id}-err`} className="mt-2 text-[13px] font-medium text-[#a4262c]">
      Departure needs to be after arrival.
    </p>
  )

  const propertyPhone = phone && !isCorporatePhone(phone) ? phone : undefined

  const footer = (
    <>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        {target ? (
          <button type="submit" className={`${pillPrimary} w-full justify-center sm:w-auto`}>
            Check Availability
            <Arrow className="h-4 w-4" />
          </button>
        ) : (
          <a href={linkHref} className={`${pillPrimary} w-full justify-center sm:w-auto`}>
            Check Availability
            <Arrow className="h-4 w-4" />
          </a>
        )}
        {propertyPhone && (
          <p className="text-[14px] leading-snug text-lake-mute">
            Prefer to talk it through?{' '}
            <a
              href={telHref(propertyPhone)}
              className="font-medium text-lake-ink underline decoration-1 underline-offset-4 hover:decoration-lake-ink"
            >
              Call {propertyPhone}
            </a>
          </p>
        )}
      </div>
      <p className="mt-3 text-[13px] leading-snug text-lake-mute">
        You confirm dates and availability on the next step.
      </p>
    </>
  )

  const box = `rounded-lg bg-white p-5 text-left shadow-[0_18px_50px_-24px_rgba(20,30,24,0.45)] ring-1 ring-lake-line md:p-7 ${className}`

  // No parameters to carry: a fieldset with the same copy, linking straight to
  // the destination.
  if (!target) {
    return (
      <div data-lk-availability="" className={box}>
        <fieldset>
          {legend}
          {fields}
          {error}
        </fieldset>
        {footer}
      </div>
    )
  }

  return (
    <form data-lk-availability="" method="get" action={target.action} className={box}>
      <fieldset>
        {legend}
        {fields}
        {error}
        {/* Recreation.gov reads the stay length rather than a departure date. */}
        {target.checkInName === 'arrivalDate' && (
          <input type="hidden" name="lengthOfStay" value={nights > 0 ? String(nights) : ''} />
        )}
      </fieldset>
      {footer}
    </form>
  )
}
