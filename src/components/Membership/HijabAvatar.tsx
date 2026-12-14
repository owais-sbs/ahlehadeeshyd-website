// Plain, faceless avatar used on women's ID cards instead of a photo.
// The same shapes are drawn on the ID card canvas (see idCard.ts),
// so the form preview and the card always match.

export const HIJAB_AVATAR_SHAPES: { d: string; fill: string }[] = [
  { d: 'M0 0 H100 V100 H0 Z', fill: '#E8F5E9' },
  // shoulders / drape
  { d: 'M8 100 C8 74 27 63 50 63 C73 63 92 74 92 100 Z', fill: '#2E7D32' },
  // hijab around the head
  { d: 'M50 13 C30 13 23 30 23 44 C23 59 32 71 50 75 C68 71 77 59 77 44 C77 30 70 13 50 13 Z', fill: '#1B5E20' },
  // face
  { d: 'M50 28 C58.5 28 64 36 64 46 C64 56 58.5 63 50 63 C41.5 63 36 56 36 46 C36 36 41.5 28 50 28 Z', fill: '#F1D3B3' },
  // hijab edge over the forehead
  { d: 'M36 40 C38 31 44 28 50 28 C56 28 62 31 64 40 C59 35 55 33 50 33 C45 33 41 35 36 40 Z', fill: '#1B5E20' },
]

export default function HijabAvatar({ className }: { className?: string }) {
  return (
    <svg
      viewBox='0 0 100 100'
      className={className}
      role='img'
      aria-label='Hijab icon used in place of a photo'
    >
      {HIJAB_AVATAR_SHAPES.map((shape, i) => (
        <path key={i} d={shape.d} fill={shape.fill} />
      ))}
    </svg>
  )
}
