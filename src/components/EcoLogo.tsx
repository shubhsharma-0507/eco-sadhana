import React from 'react';

export function EcoLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="EcoSadhana Logo"
    >
      <circle cx="20" cy="20" r="18" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
      <path
        d="M20 8L29 12.5V19.5C29 25.2 25.1 30.3 20 32C14.9 30.3 11 25.2 11 19.5V12.5L20 8Z"
        fill="#059669"
        fillOpacity="0.12"
        stroke="#059669"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 20.5L18.5 23.5L25 16.5"
        stroke="#047857"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
