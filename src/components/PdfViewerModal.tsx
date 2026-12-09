'use client'

import { useEffect, useState } from 'react'

type ActivePdf = {
  url: string
  title: string
  filename: string
}

const GENERIC_LINK_LABELS = new Set([
  'download',
  'download pdf',
  'view',
  'view pdf',
  'open',
  'open pdf',
  'pdf',
  'map',
])

function formatFilenameAsTitle(pathname: string): { title: string; filename: string } {
  const raw = pathname.split('/').pop() || 'document.pdf'
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // keep raw if malformed percent-encoding
  }
  const stem = decoded.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim()
  const title = stem
    ? stem.replace(/\b\w/g, (ch) => ch.toUpperCase())
    : 'PDF Document'
  return { title, filename: decoded }
}

function resolvePdfTitle(anchor: HTMLAnchorElement, pathname: string): { title: string; filename: string } {
  const { title: fromFile, filename } = formatFilenameAsTitle(pathname)
  const explicit = anchor.getAttribute('data-pdf-title')?.trim()
  if (explicit) return { title: explicit, filename }

  const headingEl = anchor.querySelector('h1, h2, h3, h4, [data-lk-ruled-title]')
  const headingText = (headingEl?.textContent || '').replace(/\s+/g, ' ').trim()
  if (headingText && !GENERIC_LINK_LABELS.has(headingText.toLowerCase())) {
    return { title: headingText, filename }
  }

  const rawText = (anchor.textContent || '').replace(/\s+/g, ' ').trim()
  if (rawText && !GENERIC_LINK_LABELS.has(rawText.toLowerCase())) {
    return { title: rawText, filename }
  }

  return { title: fromFile, filename }
}

export default function PdfViewerModal() {
  const [activePdf, setActivePdf] = useState<ActivePdf | null>(null)

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor || anchor.hasAttribute('data-pdf-direct')) return

      const rawHref = anchor.getAttribute('href')
      if (!rawHref) return

      let resolved: URL
      try {
        resolved = new URL(rawHref, window.location.origin)
      } catch {
        return
      }

      if (resolved.origin !== window.location.origin) return
      if (!/\.pdf$/i.test(resolved.pathname)) return

      event.preventDefault()
      const { title, filename } = resolvePdfTitle(anchor, resolved.pathname)
      setActivePdf({
        url: `${resolved.pathname}${resolved.search}${resolved.hash}`,
        title,
        filename,
      })
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [])

  useEffect(() => {
    if (!activePdf) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePdf(null)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [activePdf])

  if (!activePdf) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activePdf.title}
      data-pdf-modal="open"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={() => setActivePdf(null)}
    >
      <div
        className="relative flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1 pr-2">
            <h2 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
              {activePdf.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={activePdf.url}
              download={activePdf.filename}
              data-pdf-direct="true"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1a472a] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13351f] sm:text-sm"
            >
              <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download PDF
            </a>
            <a
              href={activePdf.url}
              target="_blank"
              rel="noopener noreferrer"
              data-pdf-direct="true"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3.5 py-2 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-100 sm:text-sm"
            >
              Open in New Tab
            </a>
            <button
              type="button"
              onClick={() => setActivePdf(null)}
              aria-label="Close PDF viewer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-950"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div className="relative flex-1 bg-neutral-100">
          <iframe
            src={activePdf.url}
            title={activePdf.title}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  )
}
