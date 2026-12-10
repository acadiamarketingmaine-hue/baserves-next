import type { ReactNode } from 'react'
import type { Photo, Stat } from '@/content'
import Eyebrow from './Eyebrow'
import SectionBridge, { HeroBridgeCarry } from './SectionBridge'
import PhoneLeadPhoto from './PhoneLeadPhoto'
import PhoneReadMore from './PhoneReadMore'
import { body, eyebrow as eyebrowClass, frame, sectionPad } from './styles'

export interface IntroFactsProps {
  id?: string
  /** Small ember label, e.g. "Est. 1939". */
  eyebrow?: string
  /** Adds the short ember rule above the eyebrow — see Eyebrow. */
  eyebrowRule?: boolean
  /** Short moss line under the label; rendered as the section's <h2>. */
  heading?: string
  /** The big serif lead. */
  lead: string
  /** Supporting paragraphs under the lead. */
  paragraphs?: string[]
  facts: Stat[]
  /** Anything else for the right column (e.g. an amenities list). */
  children?: ReactNode
  /** Suppress the generic recreation-directory bridge on standalone pages. */
  showBridge?: boolean
  /** Phones (v2) only: a real photo that opens the section. */
  phonePhoto?: Photo
  /** Phones (v2) only: the lead and paragraphs fold after three lines behind "Read more". */
  phoneFold?: boolean
}

/** Purely numeric quantities ("16", "4") count up; 4-digit calendar years ("2001", "1939") and text stay as written. */
const isCountable = (value: string) => /^\d+$/.test(value) && !/^(19|20)\d{2}$/.test(value)

/** Label + lead, then a hairline-ruled row of facts. */
export default function IntroFacts({ id, eyebrow, eyebrowRule = false, heading, lead, paragraphs = [], facts, children, showBridge = true, phonePhoto, phoneFold = false }: IntroFactsProps) {
  const copy = (
    <>
      <p
        data-reveal="up"
        className="font-lake-serif text-[30px] leading-[1.18] tracking-[-0.01em] text-lake-ink [text-wrap:pretty] md:text-[40px] lg:text-[46px]"
      >
        {lead}
      </p>
      {paragraphs.length > 0 && (
        <div data-reveal="up" className="mt-8 grid gap-5 md:mt-12 md:grid-cols-2 md:gap-x-12">
          {paragraphs.map((p) => (
            <p key={p} className={body}>
              {p}
            </p>
          ))}
        </div>
      )}
    </>
  )
  return (
    <section id={id} data-lk-intro-facts="" className={`${sectionPad}${id ? ' scroll-mt-32' : ''}`}>
      <div className={frame}>
        {phonePhoto && <PhoneLeadPhoto photo={phonePhoto} />}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <div data-reveal="up" className="lg:col-span-4 lg:pt-3">
            {eyebrow && <Eyebrow label={eyebrow} rule={eyebrowRule} />}
            {heading && <h2 className="mt-3 text-[15px] font-medium text-lake-moss">{heading}</h2>}
          </div>
          <div className="lg:col-span-8">
            {phoneFold ? <PhoneReadMore height={92}>{copy}</PhoneReadMore> : copy}
            <HeroBridgeCarry />
            {showBridge && heading ? <SectionBridge heading={heading} /> : null}
            {children}
          </div>
        </div>

        {facts.length > 0 && (
          <dl
            data-lk-facts-grid=""
            data-lk-facts-count={facts.length}
            className="mt-12 border-t border-lake-line md:mt-20 md:grid md:border-b md:py-8"
            style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
          >
            {facts.map((fact) => (
              <div
                key={fact.key}
                data-lk-fact-cell=""
                className="flex items-baseline justify-between gap-4 border-b border-lake-line py-4 md:block md:border-0 md:py-0 md:pr-6"
              >
                <dt data-lk-fact-label="" className={`${eyebrowClass} text-[11px] text-lake-moss`}>{fact.label}</dt>
                <dd
                  data-lk-fact-value=""
                  data-lk-fact-size={fact.value.length > 8 ? 'text' : 'num'}
                  className="font-lake-serif text-[24px] leading-tight text-lake-ink tabular-nums md:mt-3 md:text-[32px]"
                >
                  {isCountable(fact.value) ? (
                    // Fixed-width box so the count-up never nudges its neighbours.
                    <span
                      data-count={fact.value}
                      className="inline-block text-right tabular-nums md:text-left"
                      style={{ minWidth: `${fact.value.length}ch` }}
                    >
                      {fact.value}
                    </span>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}
