export function WaveCurtainClip({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden"
      focusable="false"
    >
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d="M0 0H1V0.955C0.84 0.99 0.66 0.93 0.5 0.955C0.34 0.98 0.16 0.92 0 0.955Z" />
        </clipPath>
      </defs>
    </svg>
  )
}
