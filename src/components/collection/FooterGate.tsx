'use client'

import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'
import { useBaV2 } from '@/lib/ba-preview'

// The collection footer: the live default, rendered on the server.
const ParentFooter = dynamic(() => import('./ParentFooter'))

/** Shows the collection footer to everyone; a browser that asked for the previous design (?v=1) gets the previous footer. */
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
