export function ShieldLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tazaShieldGrad" x1="4" y1="3" x2="36" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="tazaGoldGrad" x1="12" y1="10" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M20 3L6 8.5V19.2C6 27.6 11.9 35.2 20 37.5C28.1 35.2 34 27.6 34 19.2V8.5L20 3Z"
        fill="url(#tazaShieldGrad)"
        fillOpacity="0.16"
        stroke="url(#tazaShieldGrad)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M20 8.5L11.5 11.8V19.3C11.5 24.8 15.1 29.8 20 31.6C24.9 29.8 28.5 24.8 28.5 19.3V11.8L20 8.5Z"
        stroke="url(#tazaGoldGrad)"
        strokeWidth="1.5"
        strokeOpacity="0.85"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 19.5L18.7 22.7L25 16.2"
        stroke="#10B981"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
