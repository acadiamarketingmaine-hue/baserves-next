/**
 * National-Park Arch & Compass Heritage Stamp for BA property microsite heroes.
 * Displays strictly verified coordinates and park facts (v2 only — hidden on ?v=1).
 */

export interface HeroParkStampProps {
  /** Verified coordinate string, e.g. "38.09° N, 90.68° W" */
  coords: string
  /** Verified stamp items, e.g. ["2,157 ACRES", "350+ ANCIENT PETROGLYPHS", "11 CABINS", "BIG RIVER"] */
  facts: readonly string[]
}

export default function HeroParkStamp({ coords, facts }: HeroParkStampProps) {
  return (
    <div
      data-ba-v2-only=""
      data-lk-hero=""
      className="ba-park-stamp mt-4 inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 border border-[#e2c25a]/55 bg-[#102418]/82 px-3.5 py-2 text-white backdrop-blur-sm"
    >
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4 shrink-0 text-[#c9a227]"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
        >
          <circle cx="12" cy="12" r="9" />
          <polygon points="12,5 14.5,12 12,19 9.5,12" fill="#c9a227" stroke="none" />
          <circle cx="12" cy="12" r="1.4" fill="#102418" stroke="none" />
        </svg>
        <span className="tabular-nums">{coords}</span>
      </span>
      {facts.map((fact) => (
        <span
          key={fact}
          className="inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/90 sm:text-[11px]"
        >
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#c9a227]" />
          <span>{fact}</span>
        </span>
      ))}
    </div>
  )
}
