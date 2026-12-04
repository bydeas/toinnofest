/**
 * QYRAQ AI mark — "Қырағы қалқан" (vigilant shield):
 * a shield (digital protection) with an open eye inside (vigilance),
 * the pupil is a scanning point (AI that notices what you might miss).
 */
export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="qy-g" x1="6" y1="3" x2="42" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <path d="M24 3 41 9.2V22c0 10.6-7.2 18.8-17 22.5C14.2 40.8 7 32.6 7 22V9.2L24 3Z" fill="url(#qy-g)" />
      <path d="M11.5 23.5C15 17.6 19.2 15 24 15s9 2.6 12.5 8.5C33 29.4 28.8 32 24 32s-9-2.6-12.5-8.5Z" fill="#0B1530" />
      <circle cx="24" cy="23.5" r="5.2" fill="url(#qy-g)" />
      <circle cx="24" cy="23.5" r="2.1" fill="#0B1530" />
      <circle cx="26.1" cy="21.4" r="1.2" fill="#fff" />
    </svg>
  );
}

export function Logo({ size = 36, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark size={size} />
      <span className={`font-extrabold tracking-tight text-xl ${light ? "text-white" : "text-navy-900"}`}>
        QYRAQ<span className="ml-1 bg-gradient-to-r from-brand-blue to-brand-green bg-clip-text text-transparent">AI</span>
      </span>
    </span>
  );
}
