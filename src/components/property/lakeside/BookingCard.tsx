import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { externalProps, pillPrimary, telHref } from './styles'

export interface BookingCardProps {
  title: string
  text?: string
  cta: Cta
  phone?: string
  /** Optional live-availability cue rendered above the title/CTA. */
  availabilityCue?: string
  className?: string
}

/** The floating paper card in the hero: live availability cue, title, one sentence, book, or call. */
export default function BookingCard({ title, text, cta, phone, availabilityCue, className = '' }: BookingCardProps) {
  const cue =
    availabilityCue ??
    (cta.kind === 'booking' ? 'Live online dates — instant confirmation' : undefined)

  return (
    <div
      data-lk-booking-card=""
      className={`w-[380px] rounded-2xl bg-lake-paper p-8 text-lake-ink shadow-[0_20px_60px_-20px_rgba(0,0,0,0.45)] ${className}`}
    >
      {cue && (
        <p data-lk-booking-cue="" className="mb-3 inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.04em] text-lake-spruce">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
          <span>{cue}</span>
        </p>
      )}
      <p data-lk-booking-title="" data-ba-park-card-title="" className="font-lake-serif text-[32px] leading-[1.1]">{title}</p>
      {text && <p data-lk-booking-text="" className="mt-4 text-[15px] leading-[1.6] text-lake-mute">{text}</p>}
      <a
        data-lk-booking-cta=""
        data-ba-trail-cta="forest"
        href={cta.url}
        {...externalProps(cta.url)}
        className={`${pillPrimary} mt-6 w-full`}
      >
        <ModalBookingLabel href={cta.url} fallback={cta.label} variant="book-now" />
        <ActionSymbol href={cta.url} v2Only className="h-4 w-4 shrink-0" />
      </a>
      {phone && (
        <p data-lk-booking-phone="" className="mt-3 text-sm text-lake-mute">
          or call{' '}
          <a
            href={telHref(phone)}
            className="inline-flex min-h-[44px] items-center font-medium text-lake-ink underline decoration-lake-line underline-offset-4 hover:decoration-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-lake-spruce"
          >
            {phone}
          </a>
        </p>
      )}
    </div>
  )
}
