"use client";

import { useId } from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Pure vector SVG emblem for Institute Manager (iM monogram + cap + book + swoosh).
 * Uses unique per-instance gradient IDs so multiple logos render cleanly on the same page.
 */
export function BrandLogo({ size = 36, className = "" }: BrandLogoProps) {
  const uid = useId().replace(/:/g, "");
  const capTop = `imCapTop-${uid}`;
  const capBand = `imCapBand-${uid}`;
  const letter = `imLetter-${uid}`;
  const deepLeg = `imDeepLeg-${uid}`;
  const swoosh = `imSwoosh-${uid}`;
  const book = `imBook-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={capTop} x1="22" y1="14" x2="100" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D946EF" />
          <stop offset="48%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={capBand} x1="38" y1="36" x2="82" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id={letter} x1="36" y1="44" x2="86" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EDE9FE" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient id={deepLeg} x1="84" y1="54" x2="98" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4338CA" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={swoosh} x1="42" y1="95" x2="108" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={book} x1="12" y1="96" x2="116" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="50%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>

      {/* Tilted Graduation Cap & Left Tassel */}
      <path d="M22 31 L60 15 L98 28 L61 44 Z" fill={`url(#${capTop})`} />
      <path
        d="M39 36 C49 42 71 42 81 36 L79 47 C69 52 51 52 41 47 Z"
        fill={`url(#${capBand})`}
      />
      <path d="M27 32 L25 51" stroke="#C084FC" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="25" cy="52" r="2.7" fill="#D946EF" />
      <path d="M25 53 L21 64 H29 Z" fill={`url(#${capTop})`} />

      {/* Bold iM Monogram */}
      <circle
        cx="41.5"
        cy="54"
        r="6.4"
        fill={`url(#${letter})`}
        stroke="#4338CA"
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />
      <path
        d="M35.5 64 C35.5 62.6 36.6 61.5 38 61.5 H45 C46.4 61.5 47.5 62.6 47.5 64 V92 L35.5 87.5 Z"
        fill={`url(#${letter})`}
        stroke="#4338CA"
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />
      <path
        d="M51.5 88 V52.5 C51.5 51 52.7 50 54.2 50 H61.8 C63 50 64.1 50.6 64.8 51.6 L74.5 66.5 L84.2 51.6 C84.9 50.6 86 50 87.2 50 H94.8 C96.3 50 97.5 51 97.5 52.5 V92.5 L85.5 96 V69.5 L74.5 85.5 L63.5 69.5 V85.5 Z"
        fill={`url(#${letter})`}
        stroke="#4338CA"
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />
      <path d="M85.5 69.5 L97.5 60.5 V92.5 L85.5 96 Z" fill={`url(#${deepLeg})`} />

      {/* Open Book Pages & Cover Spread */}
      <path d="M22 97 C36 89 51 91 64 101 C50 96 35 96 22 101 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.6" />
      <path d="M106 97 C92 89 77 91 64 101 C78 96 93 96 106 101 Z" fill="#CBD5E1" />
      <path
        d="M12 109 C31 95 49 98 64 111 C49 103 31 103 12 111 Z"
        fill={`url(#${book})`}
      />
      <path
        d="M116 109 C97 95 79 98 64 111 C79 103 97 103 116 111 Z"
        fill={`url(#${book})`}
      />

      {/* Sweeping Orbit Swoosh */}
      <path
        d="M47 95 C71 81 97 65 106 46 C108.5 40 102 34 89 32 C100 37 102 43 98 50 C88 67 66 83 45 96 Z"
        fill={`url(#${swoosh})`}
      />
    </svg>
  );
}
