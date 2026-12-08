import { useId } from 'react';

export function InstagramLogo({ className = 'h-5 w-5' }) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#feda75" />
          <stop offset="25%" stopColor="#fa7e1e" />
          <stop offset="55%" stopColor="#d62976" />
          <stop offset="80%" stopColor="#962fbf" />
          <stop offset="100%" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${gradId})`} />
      <rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="3.5"
        fill="none"
        stroke="#fff"
        strokeWidth="1.7"
      />
      <circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="16.2" cy="7.8" r="1" fill="#fff" />
    </svg>
  );
}

export function LinkedInLogo({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.5 10.2h2.2v7.3H7.5v-7.3zm1.1-3.5a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zm3.3 3.5H14v1c.4-.7 1.3-1.2 2.4-1.2 2.1 0 2.9 1.3 2.9 3.4v4.1h-2.2v-3.6c0-.9-.2-1.8-1.3-1.8-1 0-1.6.7-1.6 1.8v3.6h-2.3v-7.3z"
      />
    </svg>
  );
}

export function BehanceLogo({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#1769FF" />
      <path
        fill="#fff"
        d="M6.2 8.2h3.4c1.3 0 2.1.6 2.1 1.7 0 .8-.4 1.3-1.1 1.6.9.2 1.4.9 1.4 1.8 0 1.3-1 2-2.4 2H6.2V8.2zm1.5 2.8h1.6c.6 0 1-.3 1-.8s-.4-.8-1-.8H7.7v1.6zm0 3h1.8c.7 0 1.1-.3 1.1-.9s-.4-.9-1.1-.9H7.7V14zm6-4.7h3.7v1h-3.7v-1zm1.8 1.5c1.6 0 2.6 1.1 2.6 2.8v.4h-3.8c.1.8.6 1.3 1.4 1.3.6 0 1-.2 1.2-.6l1.1.5c-.4.8-1.2 1.3-2.3 1.3-1.7 0-2.8-1.1-2.8-2.8 0-1.7 1.1-2.9 2.6-2.9zm-1.2 2.2h2.4c-.1-.7-.5-1.1-1.2-1.1-.6 0-1.1.4-1.2 1.1z"
      />
    </svg>
  );
}

export const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    handle: '@_davidbanga',
    href: 'https://www.instagram.com/_davidbanga/',
    icon: InstagramLogo,
  },
  {
    name: 'Behance',
    handle: 'David Banga',
    href: 'https://www.behance.net/',
    icon: BehanceLogo,
  },
  {
    name: 'LinkedIn',
    handle: 'David Banga',
    href: 'https://www.linkedin.com/in/david-banga-4b6787397?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    icon: LinkedInLogo,
  },
];
