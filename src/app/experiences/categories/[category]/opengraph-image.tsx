import { ImageResponse } from 'next/og'
import { CARD_SIZE, CategoryCard } from '@/components/og/CategoryCard'

export const runtime = 'edge'

export const size = CARD_SIZE
export const contentType = 'image/png'
export const alt = 'BA Services experiences across America’s national forests and state parks'

export default async function Image({ params }: { params: { category: string } }) {
  return new ImageResponse(<CategoryCard category={params.category} />, { ...size })
}
