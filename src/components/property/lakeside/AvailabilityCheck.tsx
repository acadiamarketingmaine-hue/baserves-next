'use client'

import { useId, useState, type FormEvent } from 'react'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import CalendarDateField from '@/components/ui/CalendarDateField'
import { useBaV2 } from '@/lib/ba-preview'
import {
  bookingFormTarget,
  bookingUrlFor,
  nightsBetween,
  todayISO,
} from '@/lib/booking'
import { dispatchOpenUnifiedBooking, parseBookingTargetUrl } from '@/lib/unified-booking'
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
  'h-12 w-full rounded-md border border-lake-line bg-white px-3 text-[16px] text-lake-ink sm:text-[15px] outline-none transition-colors focus:border-lake-spruce focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lake-spruce'

export default function AvailabilityCheck({ bookingUrl, phone, place, className = '' }: AvailabilityCheckProps) {
  const id = useId()
  const isV2 = useBaV2()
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
  const actionUrl = target?.action ?? linkHref

  const handleV2Submit = (e: FormEvent<HTMLFormElement>) => {
    if (!isV2) return
    if (reversed) {
      e.preventDefault()
      setTouched(true)
      return
    }
    try {
      const parsed = parseBookingTargetUrl(new URL(linkHref, window.location.origin))
      if (parsed) {
        e.preventDefault()
        dispatchOpenUnifiedBooking({
          ...parsed,
          checkIn: checkIn || parsed.checkIn,
          checkOut: !reversed && checkOut ? checkOut : parsed.checkOut,
          guests: guests ? Number(guests) : parsed.guests,
          sourceUrl: linkHref,
        })
      }
    } catch {
      // allow standard form GET fallback
    }
  }

  const fields = (
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <div>
        <label htmlFor={`${id}-in`} className={fieldLabel}>
          Arrival
        </label>
        {isV2 ? (
          <CalendarDateField
            id={`${id}-in`}
            name={target?.checkInName}
            ariaLabel="Arrival date"
            value={checkIn}
            min={todayISO()}
            rangeStart={checkIn || undefined}
            rangeEnd={!reversed && checkOut ? checkOut : undefined}
            allowClear
            placeholder="Select arrival"
            onChange={(v) => {
              setCheckIn(v)
              setTouched(true)
            }}
          />
        ) : (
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
        )}
      </div>
      <div>
        <label htmlFor={`${id}-out`} className={fieldLabel}>
          Departure
        </label>
        {isV2 ? (
          <CalendarDateField
            id={`${id}-out`}
            name={target?.checkOutName}
            ariaLabel="Departure date"
            value={checkOut}
            min={checkIn || todayISO()}
            rangeStart={checkIn || undefined}
            rangeEnd={!reversed && checkOut ? checkOut : undefined}
            isRangeEnd
            invalid={reversed}
            ariaDescribedBy={reversed ? `${id}-err` : undefined}
            allowClear
            placeholder="Select departure"
            onChange={(v) => {
              setCheckOut(v)
              setTouched(true)
            }}
          />
        ) : (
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
        )}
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
            <ModalBookingLabel href={actionUrl} fallback="Check Availability" variant="book-now" />
            <ActionSymbol href={actionUrl} v2Only className="h-4 w-4 shrink-0" />
          </button>
        ) : (
          <a href={linkHref} className={`${pillPrimary} w-full justify-center sm:w-auto`}>
            <ModalBookingLabel href={linkHref} fallback="Check Availability" variant="book-now" />
            <ActionSymbol href={linkHref} v2Only className="h-4 w-4 shrink-0" />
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
    <form data-lk-availability="" method="get" action={target.action} onSubmit={handleV2Submit} className={box}>
      <fieldset>
        {legend}
        {fields}
        {error}
        {target.checkInName === 'arrivalDate' && (
          <input type="hidden" name="lengthOfStay" value={nights > 0 ? String(nights) : ''} />
        )}
      </fieldset>
      {footer}
    </form>
  )
}
