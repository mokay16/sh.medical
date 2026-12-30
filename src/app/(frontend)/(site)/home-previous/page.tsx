import type { Metadata } from 'next'
import { HomePage } from '@/components/HomePage'
import { PreviewSwitch } from '@/components/home-preview/shared'
import '@/components/home-preview/preview.css'

export const metadata: Metadata = { title: 'Previous home page', robots: { index: false, follow: false } }

/** The home page before option 3 took its place, kept for comparison. */
export default function HomePrevious() {
  return (
    <>
      <HomePage />
      <PreviewSwitch current={0} />
    </>
  )
}
