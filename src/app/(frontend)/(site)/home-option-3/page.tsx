import type { Metadata } from 'next'
import { PreviewSwitch } from '@/components/home-preview/shared'
import Home from '../page'
import '@/components/home-preview/preview.css'

export const metadata: Metadata = { title: 'Home page preview, option 3', robots: { index: false, follow: false } }

/** Option 3: the live home page itself, with the department cards in two columns (styles in preview.css). */
export default function HomeOption3() {
  return (
    <div className="home-2col">
      <Home />
      <PreviewSwitch current={3} />
    </div>
  )
}
