import React from "react";

export function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function TelegramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.94 4.66a1.15 1.15 0 0 0-1.22-.2L2.88 11.55a1.05 1.05 0 0 0 .06 1.98l4.53 1.56 1.75 5.47a1 1 0 0 0 1.65.43l2.63-2.54 4.74 3.5a1.1 1.1 0 0 0 1.73-.66l2.45-15.44a1.15 1.15 0 0 0-.48-1.19ZM9.53 15.17l-.34 3.4-1.08-3.36 9.8-6.44-8.38 6.4Z" />
    </svg>
  );
}

export function BaleIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.5C6.75 2.5 2.5 6.53 2.5 11.5c0 2.02.7 3.88 1.88 5.38L3.2 21l4.47-1.25c1.33.54 2.8.85 4.33.85 5.25 0 9.5-4.03 9.5-9.1S17.25 2.5 12 2.5Z"
        fill="currentColor"
      />
      <path
        d="M8.4 13.8c1.45 1.35 3.45 1.65 5.65.65 1.3-.6 2.15-1.55 2.55-2.75"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="9.7" r="1.15" fill="#FFFFFF" />
      <circle cx="14.5" cy="9.2" r="1.15" fill="#FFFFFF" />
    </svg>
  );
}
