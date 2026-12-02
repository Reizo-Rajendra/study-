import React from 'react';

interface IconProps {
  size?: number;
}

export function BrandEmblem({ size = 34 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="10" fill="#167F3B" stroke="#0F5C2A" strokeWidth="2.2" />
      <rect x="7" y="8" width="14" height="17" rx="4" fill="#FFFFFF" />
      <path d="M11 13.5H17M11 17.5H15.5" stroke="#167F3B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="22" r="6.5" fill="#0077C2" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M22.3 19.6L26.5 22L22.3 24.4V19.6Z" fill="#FFFFFF" />
    </svg>
  );
}

export function FlameGlyph({ active = false, size = 20 }: IconProps & { active?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12.5 2.5C12.5 2.5 18 7.2 18 13.2C18 17.3 15.2 20.5 11.8 20.5C8.3 20.5 5.8 17.7 5.8 14C5.8 11.1 7.6 8.5 9.1 7.1C9.1 7.1 9.4 9.7 11 10.6C10.8 7.5 12.5 2.5 12.5 2.5Z"
        fill={active ? '#FBBF24' : 'none'}
        stroke={active ? '#B45309' : 'currentColor'}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function XpBoltGlyph({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#E0F2FE" stroke="#005A96" strokeWidth="2" />
      <path d="M13 6.5L8.5 13H12L11 17.5L15.5 11H12L13 6.5Z" fill="#0077C2" />
    </svg>
  );
}

export function BlueprintGlyph({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="17" rx="3.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 8.5H16M8 12.5H16M8 16.5H12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CompassPathGlyph({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="6.5" cy="17.5" r="2.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M9 17.5H14C15.9 17.5 17.5 15.9 17.5 14V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TrophyHistoryGlyph({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4.5H17V10.5C17 13.3 14.8 15.5 12 15.5C9.2 15.5 7 13.3 7 10.5V4.5Z" stroke="currentColor" strokeWidth="2" />
      <path d="M12 15.5V19.5M8.5 19.5H15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 6.5H4.5V9.5C4.5 10.9 5.6 12 7 12M17 6.5H19.5V9.5C19.5 10.9 18.4 12 17 12" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function CheckGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10.5L8.2 14.5L16 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function SunGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="2" />
      <path d="M10 2V4M10 16V18M2 10H4M16 10H18M4.3 4.3L5.7 5.7M14.3 14.3L15.7 15.7M15.7 4.3L14.3 5.7M5.7 14.3L4.3 15.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MoonGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2A6.5 6.5 0 1 0 15.8 12.6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function SlidersGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="7.5" cy="5" r="2" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2" />
      <circle cx="13" cy="10" r="2" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2" />
      <circle cx="6.5" cy="15" r="2" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function VolumeGlyph({ muted, size = 18 }: IconProps & { muted: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 8H6.8L11.5 4V16L6.8 12H3V8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {muted ? (
        <path d="M14.5 7.5L18 12.5M18 7.5L14.5 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M14.5 7.2C15.6 8.5 15.6 11.5 14.5 12.8M16.8 5.2C18.5 7.8 18.5 12.2 16.8 14.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function PauseGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
      <rect x="11.5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
    </svg>
  );
}

export function PlayGlyph({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M6 4.5L15.5 10L6 15.5V4.5Z" fill="currentColor" />
    </svg>
  );
}
