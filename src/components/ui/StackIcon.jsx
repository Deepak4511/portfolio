const ICON_PATHS = {
  cube: (
    <>
      <path d="M20 4l14 8v16l-14 8-14-8V12z" />
      <path d="M6 12l14 8 14-8M20 20v16" />
    </>
  ),
  terminal: <path d="M7 11l10 9-10 9M20 31h13" />,
  layers: (
    <>
      <path d="M20 5l15 8-15 8-15-8z" />
      <path d="M5 20l15 8 15-8M5 27l15 8 15-8" />
    </>
  ),
  cpu: (
    <>
      <rect x="10" y="10" width="20" height="20" rx="4" />
      <path d="M16 4v6M24 4v6M16 30v6M24 30v6M4 16h6M4 24h6M30 16h6M30 24h6" />
    </>
  ),
  database: (
    <>
      <ellipse cx="20" cy="9" rx="13" ry="5" />
      <path d="M7 9v11c0 2.8 5.8 5 13 5s13-2.2 13-5V9M7 20v11c0 2.8 5.8 5 13 5s13-2.2 13-5V20" />
    </>
  ),
  code: <path d="M13 11L4 20l9 9M27 11l9 9-9 9M23 6l-6 28" />,
  git: (
    <>
      <circle cx="11" cy="8" r="4" />
      <circle cx="11" cy="32" r="4" />
      <circle cx="29" cy="14" r="4" />
      <path d="M11 12v16M29 18c0 7-18 4-18 10" />
    </>
  ),
  sparkle: (
    <>
      <path d="M18 5l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
      <path d="M32 4v8M28 8h8" />
    </>
  ),
};

export default function StackIcon({ name }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name] || ICON_PATHS.cube}
    </svg>
  );
}
