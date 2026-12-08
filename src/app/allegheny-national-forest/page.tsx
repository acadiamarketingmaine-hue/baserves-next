import type { Metadata } from 'next'
import AlleghenyHubPage, { HUB_PATH } from '@/components/pages/new-forests/AlleghenyHubPage'
import { newForestMetadata } from '@/components/pages/new-forests/NewForestPage'
import { alleghenyNationalForest as content } from '@/content/defaults/allegheny-national-forest'

export const metadata: Metadata = newForestMetadata(content, HUB_PATH)

export default function AlleghenyNationalForestPage() {
  return <AlleghenyHubPage />
}
