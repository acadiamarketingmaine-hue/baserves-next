/**
 * The 1200x630 category card, shared by the per-category opengraph-image and
 * twitter-image routes so both share one design. Edge-safe: no imports beyond
 * the plain data file.
 */
import { CATEGORY_CARDS } from '@/data/experience-category-cards'

export const CARD_SIZE = { width: 1200, height: 630 }

export function categoryCardParams(category: string) {
  const card = CATEGORY_CARDS[category]
  return {
    name: card?.name ?? 'Outdoor Experiences',
    regions: card?.regions ?? 'National forests & state parks across America',
  }
}

export function CategoryCard({ category }: { category: string }) {
  const { name, regions } = categoryCardParams(category)
  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #0f2d1a 0%, #1a472a 35%, #2d5a3c 72%, #3d6b4c 100%)',
        position: 'relative',
        padding: '64px 72px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '18px', zIndex: 10 }}>
        <svg width="56" height="56" viewBox="0 0 100 100">
          <circle cx="50" cy="70" r="20" fill="#3d6b4c" />
          <ellipse cx="50" cy="50" rx="30" ry="22" fill="#2d5a3c" />
          <ellipse cx="50" cy="35" rx="22" ry="16" fill="#3d6b4c" />
          <ellipse cx="50" cy="22" rx="14" ry="10" fill="#4a7c59" />
          <rect x="47" y="70" width="6" height="18" fill="#8B4513" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '26px', fontWeight: 700, color: 'white', letterSpacing: '-0.5px' }}>BA Services</span>
          <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase', letterSpacing: '2px' }}>
            Experiences
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', zIndex: 10 }}>
        <div
          style={{
            fontSize: name.length > 26 ? '62px' : '76px',
            fontWeight: 800,
            color: 'white',
            lineHeight: 1.05,
            letterSpacing: '-1.5px',
            maxWidth: '980px',
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: '26px', color: 'rgba(255,255,255,0.86)', marginTop: '22px', maxWidth: '940px' }}>{regions}</div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
          borderTop: '1px solid rgba(255,255,255,0.22)',
          paddingTop: '22px',
        }}
      >
        <span style={{ fontSize: '22px', color: 'rgba(255,255,255,0.86)' }}>Reserve online · On-site hosts · (207) 307-7903</span>
        <span style={{ fontSize: '22px', fontWeight: 700, color: 'white' }}>baserves.com</span>
      </div>
    </div>
  )
}
