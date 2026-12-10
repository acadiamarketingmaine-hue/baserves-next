import type { ReactNode } from 'react'
import '@/components/property/lakeside/guide-phone.css'

export default function GuidesLayout({ children }: { children: ReactNode }) {
  return (
    <div data-ba-guide-page="" data-ba-guide-phone="">
      {children}
    </div>
  )
}
