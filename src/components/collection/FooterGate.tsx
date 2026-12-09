'use client'

import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'
import { useBaV2 } from '@/lib/ba-preview'

// The collection design preview (?v=2): loaded only when the switch is on.
const ParentFooter = dynamic(() => import('./ParentFooter'), { ssr: false })

/** Shows the current footer to everyone; swaps in the collection footer when the preview switch is on. */
export default function FooterGate({
  children,
  phoneHref,
  phoneDisplay,
  email,
}: {
  children: ReactNode
  phoneHref: string
  phoneDisplay: string
  email: string
}) {
  const v2 = useBaV2()
  return v2 ? <ParentFooter phoneHref={phoneHref} phoneDisplay={phoneDisplay} email={email} /> : <>{children}</>
}
