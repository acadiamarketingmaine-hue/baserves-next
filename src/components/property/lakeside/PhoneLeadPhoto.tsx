import Image from 'next/image'
import type { Photo } from '@/content'
import './property-phone.css'

/**
 * Phones only (v2, 767px and under): a real photo at full width that opens a
 * section before its words. Hidden at 768px and up and on ?v=1, so desktop
 * and the previous design are unchanged. Use only real BA photos.
 */
export default function PhoneLeadPhoto({ photo, className = '' }: { photo: Photo; className?: string }) {
  return (
    <div data-ba-phone-lead="" data-ba-v2-only="" className={className}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover" />
    </div>
  )
}
