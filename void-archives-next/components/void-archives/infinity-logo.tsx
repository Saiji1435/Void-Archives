export function InfinityLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 32"
      aria-hidden="true"
      className={`animate-logo-pulse ${className ?? ""}`}
    >
      <path
        d="M16 16c0-7 5-12 12-12s12 5 12 12-5 12-12 12c-5 0-8-3-12-8-4 5-7 8-12 8-7 0-12-5-12-12s5-12 12-12c5 0 8 3 12 8z"
        fill="none"
        stroke="url(#infinityGradient)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="infinityGradient" x1="0" y1="0" x2="64" y2="32">
          <stop offset="0%" stopColor="oklch(0.78 0.1 295)" />
          <stop offset="100%" stopColor="oklch(0.55 0.16 295)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
