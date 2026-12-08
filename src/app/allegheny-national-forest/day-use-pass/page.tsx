import type { Metadata } from 'next'
import AlleghenyPassPage from '@/components/pages/new-forests/AlleghenyPassPage'
import { alleghenyDayUsePass as pass, PASS_PATH } from '@/content/defaults/allegheny-day-use-pass'
import { newForestRobots } from '@/data/new-forests'
import { og } from '@/lib/seo'

const robots = newForestRobots(PASS_PATH)

export const metadata: Metadata = {
  title: { absolute: pass.seo.title },
  description: pass.seo.description,
  alternates: { canonical: PASS_PATH },
  openGraph: og(PASS_PATH),
  // Only set when closed: an explicit `undefined` would wipe the site default.
  ...(robots ? { robots } : {}),
}

export default function AlleghenyDayUsePassPage() {
  return <AlleghenyPassPage />
}
