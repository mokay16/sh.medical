'use client'

import { getImageProps } from 'next/image'

type Props = { desktop: string; mobile: string; alt: string }

/**
 * An art-directed, full-bleed photo: one crop for desktop and another for phones (900px and narrower),
 * loaded eagerly at high priority. A client component because the site's image loader runs in the browser.
 */
export function HeroPhoto({ desktop, mobile, alt }: Props) {
  const common = { alt, fill: true, sizes: '100vw', loading: 'eager', fetchPriority: 'high' } as const
  const { srcSet: mobileSet } = getImageProps({ ...common, src: mobile }).props
  const { srcSet: desktopSet, ...img } = getImageProps({ ...common, src: desktop }).props
  return (
    <picture>
      <source media="(max-width: 900px)" srcSet={mobileSet} sizes="(max-width: 640px) 156vw, 100vw" />
      <source media="(min-width: 901px)" srcSet={desktopSet} sizes="100vw" />
      <img {...img} alt={alt} style={{ ...img.style, objectFit: 'cover' }} />
    </picture>
  )
}
