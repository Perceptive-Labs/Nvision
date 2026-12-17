// Original line drawings of the ten classic diamond cuts.
const paths: Record<string, React.ReactNode> = {
  Round: (
    <>
      <circle cx="40" cy="40" r="30" />
      <path d="M40 10v0M28 18h24l10 10v24L52 62H28L18 52V28Z" />
      <path d="M28 18 40 10l12 8M62 28l8 12-8 12M52 62l-12 8-12-8M18 52l-8-12 8-12" />
      <path d="M28 18 40 40 52 18M62 28 40 40l22 24M18 28l22 12-22 12M28 62l12-22 12 22" />
    </>
  ),
  Radiant: (
    <>
      <path d="M26 8h28l6 6v52l-6 6H26l-6-6V14Z" />
      <path d="M30 16h20l4 4v40l-4 4H30l-4-4V20Z" />
      <path d="M26 8l4 8M54 8l-4 8M54 72l-4-8M26 72l4-8M30 16l20 48M50 16 30 64" />
    </>
  ),
  Oval: (
    <>
      <ellipse cx="40" cy="40" rx="20" ry="32" />
      <ellipse cx="40" cy="40" rx="11" ry="19" />
      <path d="M40 8v13M40 59v13M20 40h9M51 40h9M26 18l8 8M54 18l-8 8M26 62l8-8M54 62l-8-8" />
    </>
  ),
  Asscher: (
    <>
      <path d="M22 8h36l14 14v36L58 72H22L8 58V22Z" />
      <path d="M26 17h28l9 9v28l-9 9H26l-9-9V26Z" />
      <path d="M30 26h20l4 4v20l-4 4H30l-4-4V30Z" />
      <path d="M8 22l18-5M58 8l-4 9M72 58l-9-4M22 72l4-9" />
    </>
  ),
  Marquise: (
    <>
      <path d="M40 6c16 12 16 56 0 68C24 62 24 18 40 6Z" />
      <path d="M40 22c6 6 6 30 0 36-6-6-6-30 0-36Z" />
      <path d="M40 6v16M40 58v16M30 40h20" />
    </>
  ),
  Cushion: (
    <>
      <rect x="10" y="10" width="60" height="60" rx="16" />
      <rect x="22" y="22" width="36" height="36" rx="8" />
      <path d="M14 14l12 12M66 14 54 26M66 66 54 54M14 66l12-12M40 10v12M40 58v12M10 40h12M58 40h12" />
    </>
  ),
  Pear: (
    <>
      <path d="M40 6C30 22 18 38 18 52a22 22 0 0 0 44 0C62 38 50 22 40 6Z" />
      <path d="M40 26c-5 9-11 18-11 26a11 11 0 0 0 22 0c0-8-6-17-11-26Z" />
      <path d="M40 6v20M18 52h11M51 52h11M40 63v11" />
    </>
  ),
  Princess: (
    <>
      <rect x="10" y="10" width="60" height="60" />
      <rect x="24" y="24" width="32" height="32" />
      <path d="M10 10l14 14M70 10 56 24M70 70 56 56M10 70l14-14" />
    </>
  ),
  Heart: (
    <>
      <path d="M40 70 12 40C4 30 8 12 24 12c8 0 13 6 16 10 3-4 8-10 16-10 16 0 20 18 12 28Z" />
      <path d="M40 56 26 40c-4-5-2-14 6-14 4 0 6 3 8 5 2-2 4-5 8-5 8 0 10 9 6 14Z" />
      <path d="M40 22v9M12 40h14M54 40h14M40 56v14" />
    </>
  ),
  Emerald: (
    <>
      <path d="M24 6h32l8 8v52l-8 8H24l-8-8V14Z" />
      <path d="M28 14h24l4 4v44l-4 4H28l-4-4V18Z" />
      <path d="M32 22h16v36H32Z" />
    </>
  ),
};

export function ShapeIcon({ shape, className = "" }: { shape: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {paths[shape]}
    </svg>
  );
}
