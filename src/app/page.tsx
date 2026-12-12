import type { Metadata } from 'next'
import HomeClient from '@/components/HomeClient'
import { PageSchema } from '@/components/SchemaMarkup'
import { videoObject } from '@/lib/schema'
import { utcDateKey } from '@/lib/featured-rotation'
import { getSocialFeed } from '@/lib/social-feed'
import { iowaRestAreas } from '@/data/iowa-rest-areas'
import { utahRestAreas } from '@/data/utah-rest-areas'

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
}

// This page is statically generated (no dynamic APIs used), so without a
// revalidate window the HTML — including the Featured Destinations order —
// would be baked in once at build time and never change until the next
// deploy. ISR regenerates it in the background at most once an hour, which
// is how the day-based rotation (src/lib/featured-rotation.ts) actually
// changes over time in production while the page stays cacheable.
export const revalidate = 3600

export default async function HomePage() {
  const featuredDateKey = utcDateKey(new Date())
  const socialPosts = await getSocialFeed()
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/videos/hero-poster.jpg"
        {...({ fetchPriority: 'high' } as Record<string, string>)}
      />
      <PageSchema
        url="/"
        name="BA Services | Campgrounds, Parks & DOT Rest Areas"
        description="BA Services manages campgrounds, national forests, state parks, and DOT rest areas across nine states, with well-kept facilities for visitors."
        image={{ url: '/videos/hero-poster.jpg', caption: 'BA Services managed recreation areas' }}
        nodes={[
          videoObject({
            url: '/',
            name: 'Find Your Adventure — BA Services',
            description:
              'Hero video: from the rockbound coast of Maine to the salt flats of Utah, BA Services managed sites offer well-kept facilities, unspoiled scenery, and seamless experiences for every visitor.',
            thumbnailUrl: '/videos/hero-poster.jpg',
            uploadDate: '2026-03-18T00:00:00-04:00',
            duration: 'PT21S',
            contentUrl: '/videos/hero-2880.mp4',
          }),
        ]}
      />
      <HomeClient
        featuredDateKey={featuredDateKey}
        socialPosts={socialPosts}
        restAreas={{ utah: utahRestAreas.length, iowa: iowaRestAreas.length }}
      />
    </>
  )
}
