export function AjoLogo({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width={size} height={size} role="img" aria-label="Ajo" className={className}>
      <rect width="96" height="96" rx="22" fill="#064e3b"/><circle cx="48" cy="48" r="30" fill="none" stroke="#34d399" strokeOpacity=".35" strokeWidth="2" strokeDasharray="3 5"/><circle cx="48.0" cy="18.0" r="9" fill="#fbbf24"/><circle cx="74.0" cy="33.0" r="6" fill="#6ee7b7"/><circle cx="74.0" cy="63.0" r="6" fill="#6ee7b7"/><circle cx="48.0" cy="78.0" r="6" fill="#6ee7b7"/><circle cx="22.0" cy="63.0" r="6" fill="#6ee7b7"/><circle cx="22.0" cy="33.0" r="6" fill="#6ee7b7"/><circle cx="48" cy="48" r="13" fill="#fbbf24"/><circle cx="48" cy="48" r="8" fill="none" stroke="#064e3b" strokeWidth="2.5"/><path d="M45 48h6M48 45v6" stroke="#064e3b" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}
