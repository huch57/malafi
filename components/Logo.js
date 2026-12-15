import Link from "next/link";
import { useId } from "react";

export function LogoMark({ size = 36 }) {
  const gradientId = `malafi-gradient-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="4" y1="6" x2="44" y2="44">
          <stop stopColor="#2563EB" />
          <stop offset="0.6" stopColor="#06B6D4" />
          <stop offset="1" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <rect x="15" y="3" width="19" height="24" rx="3" fill="#06B6D4" opacity=".85" />
      <path d="M4 15a4 4 0 0 1 4-4h10l4 4h18a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V15Z" fill={`url(#${gradientId})`} />
      <path d="M13 36v-8m0 3c0-4 8-4 8 0v5m0-4c0-4 7-4 7 0v4" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="ملفّي | Malafi">
      <LogoMark />
      <span className="text-lg font-bold">ملفّي</span>
      <span className="text-line">|</span>
      <span className="text-lg font-bold tracking-wide" dir="ltr">MALAFI</span>
    </Link>
  );
}
