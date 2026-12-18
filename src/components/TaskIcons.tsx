import React from 'react';
import type { TaskIconId } from '../types';

export const TASK_ICON_IDS: TaskIconId[] = [
  'lotus',
  'prayer',
  'sneaker',
  'notebook',
  'water',
  'book',
  'briefcase',
  'moon',
  'heart',
  'dumbbell',
  'sun',
];

export function TaskIcon3D({
  id,
  size = 28,
  className = '',
}: {
  id: TaskIconId;
  size?: number;
  className?: string;
}) {
  switch (id) {
    case 'prayer':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="domeGrad" x1="24" y1="12" x2="24" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="crescentGold" x1="18" y1="6" x2="30" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          {/* Crescent & star */}
          <path
            d="M25.8 11.4C24.4 11.9 22.8 11.2 22.4 9.8C22 8.7 22.4 7.5 23.3 6.9C21.4 6.9 19.9 8.5 19.9 10.4C19.9 12.3 21.5 13.9 23.4 13.9C24.7 13.9 25.8 13.1 26.4 12C26.2 11.8 26 11.6 25.8 11.4Z"
            fill="url(#crescentGold)"
          />
          <rect x="23.2" y="13.2" width="1.6" height="3.2" rx="0.8" fill="#fbbf24" />
          {/* Mosque dome */}
          <path
            d="M12 28C12 21.4 18.2 17.8 24 14.8C29.8 17.8 36 21.4 36 28V38H12V28Z"
            fill="url(#domeGrad)"
          />
          {/* Side minarets */}
          <rect x="7" y="21" width="5" height="17" rx="2.2" fill="#059669" />
          <path d="M7 22L9.5 17L12 22H7Z" fill="#fcd34d" />
          <rect x="36" y="21" width="5" height="17" rx="2.2" fill="#059669" />
          <path d="M36 22L38.5 17L41 22H36Z" fill="#fcd34d" />
          {/* Arch doorway */}
          <path
            d="M20 38V31.5C20 28.8 22 27 24 25.8C26 27 28 28.8 28 31.5V38H20Z"
            fill="#022c22"
            opacity="0.72"
          />
          <rect x="6" y="37" width="36" height="3" rx="1.5" fill="#d1fae5" opacity="0.7" />
        </svg>
      );
    case 'lotus':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="lotusG1" x1="24" y1="8" x2="24" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f5d0fe" />
              <stop offset="55%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
            <linearGradient id="lotusG2" x1="10" y1="20" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="100%" stopColor="#6d28d9" />
            </linearGradient>
          </defs>
          <path d="M24 10C19.5 16.5 19.5 25 24 31C28.5 25 28.5 16.5 24 10Z" fill="url(#lotusG1)" />
          <path d="M13 17C12.5 24.5 16.5 30.5 23.5 32.5C21.5 25.5 18 20.5 13 17Z" fill="url(#lotusG2)" opacity="0.92" />
          <path d="M35 17C35.5 24.5 31.5 30.5 24.5 32.5C26.5 25.5 30 20.5 35 17Z" fill="url(#lotusG2)" opacity="0.92" />
          <path d="M7 27C10.5 32.5 16.5 35.5 24 35.5C21 31 15 27.5 7 27Z" fill="#a78bfa" opacity="0.88" />
          <path d="M41 27C37.5 32.5 31.5 35.5 24 35.5C27 31 33 27.5 41 27Z" fill="#a78bfa" opacity="0.88" />
          <ellipse cx="24" cy="36.5" rx="11" ry="2.2" fill="#6366f1" opacity="0.35" />
          <circle cx="24" cy="14" r="3.4" fill="#fae8ff" />
        </svg>
      );
    case 'sneaker':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="shoeG1" x1="8" y1="16" x2="40" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c4b5fd" />
              <stop offset="55%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#5b21b6" />
            </linearGradient>
          </defs>
          <path d="M11 29.5L15.5 17.5C16.2 15.8 18.4 15.4 19.6 16.8L23 20.5C25.5 22.8 29 24.2 33 24.6C37.2 25 40 27.1 40 30V31.5H11V29.5Z" fill="url(#shoeG1)" />
          <path d="M10 31.5H40.5C41.3 31.5 42 32.2 42 33C42 34.4 40.9 35.5 39.5 35.5H11C9.6 35.5 8.5 34.4 8.5 33C8.5 32.2 9.2 31.5 10 31.5Z" fill="#e9e7ff" />
          <path d="M21 20.5L25.5 18.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d="M24 23.5L28.5 21.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d="M11 33.5H39" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <path d="M7 22H12M5 26H10" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'notebook':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="padG1" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f5f3ff" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
          <rect x="13" y="9" width="24" height="31" rx="5" fill="#4c1d95" opacity="0.35" transform="translate(2 2)" />
          <rect x="12" y="8" width="24" height="31" rx="5" fill="url(#padG1)" />
          <rect x="12" y="8" width="5.5" height="31" rx="2.5" fill="#7c3aed" />
          <rect x="21" y="15" width="11" height="2.4" rx="1.2" fill="#6366f1" opacity="0.7" />
          <rect x="21" y="21" width="9" height="2.4" rx="1.2" fill="#8b5cf6" opacity="0.55" />
          <rect x="21" y="27" width="11" height="2.4" rx="1.2" fill="#8b5cf6" opacity="0.45" />
          <circle cx="10" cy="14" r="1.8" fill="#e9d5ff" />
          <circle cx="10" cy="23.5" r="1.8" fill="#e9d5ff" />
          <circle cx="10" cy="33" r="1.8" fill="#e9d5ff" />
        </svg>
      );
    case 'water':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="glassG1" x1="14" y1="10" x2="34" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="waterFill" x1="24" y1="18" x2="24" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <path d="M13 10H35L32.2 37.5C32 39.2 30.6 40.5 28.9 40.5H19.1C17.4 40.5 16 39.2 15.8 37.5L13 10Z" fill="url(#glassG1)" stroke="#bae6fd" strokeWidth="1.5" />
          <path d="M14.7 19.5C18.5 17.5 22 21.5 25.5 19.5C28.5 17.8 31 19 33.4 19.5L31.7 37.2C31.5 38.4 30.5 39.3 29.3 39.3H18.7C17.5 39.3 16.5 38.4 16.3 37.2L14.7 19.5Z" fill="url(#waterFill)" />
          <path d="M17.5 14L19 35" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
          <ellipse cx="24" cy="10" rx="11" ry="2.2" fill="#e0f2fe" opacity="0.65" />
        </svg>
      );
    case 'book':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bookG1" x1="12" y1="7" x2="36" y2="41" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#5b21b6" />
            </linearGradient>
          </defs>
          <rect x="11" y="8" width="26" height="32" rx="4.5" fill="url(#bookG1)" />
          <rect x="11" y="8" width="5.5" height="32" rx="2.5" fill="#4c1d95" />
          <path d="M13.5 34H36.5V37.5C36.5 38.9 35.4 40 34 40H15.5C14.1 40 13 38.9 13 37.5V34H13.5Z" fill="#f5f3ff" />
          <rect x="21" y="15" width="11" height="2.6" rx="1.3" fill="#e9d5ff" opacity="0.88" />
          <rect x="21" y="20.5" width="7.5" height="2.2" rx="1.1" fill="#ddd6fe" opacity="0.65" />
          <path d="M29 34V43L31.5 41L34 43V34H29Z" fill="#34d399" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bagG1" x1="8" y1="15" x2="40" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#3730a3" />
            </linearGradient>
          </defs>
          <path d="M18 15V12C18 10.3 19.3 9 21 9H27C28.7 9 30 10.3 30 12V15" stroke="#a5b4fc" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="8" y="15" width="32" height="23" rx="6" fill="url(#bagG1)" />
          <path d="M8 22C8 22 16 26 24 26C32 26 40 22 40 22V19C40 16.8 38.2 15 36 15H12C9.8 15 8 16.8 8 19V22Z" fill="#818cf8" opacity="0.55" />
          <rect x="20.5" y="23.5" width="7" height="5" rx="1.8" fill="#fef3c7" />
        </svg>
      );
    case 'moon':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="moonG1" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f5d0fe" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <path d="M33.8 29.6C25.9 31.3 18.6 24.1 20.3 16.2C20.9 13.4 22.4 10.9 24.6 9.2C16.2 9.4 9.5 16.3 9.5 24.8C9.5 33.4 16.5 40.4 25.1 40.4C31.2 40.4 36.5 36.9 39.1 31.8C37.5 30.8 35.7 30 33.8 29.6Z" fill="url(#moonG1)" />
          <circle cx="33" cy="14" r="2.2" fill="#fde68a" />
          <circle cx="39" cy="20" r="1.4" fill="#e9d5ff" />
        </svg>
      );
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="heartG1" x1="12" y1="12" x2="36" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="55%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#9d174d" />
            </linearGradient>
          </defs>
          <path d="M24 39C24 39 9.5 30.1 9.5 19.2C9.5 14 13.6 10 18.5 10C21.3 10 23.2 11.4 24 13C24.8 11.4 26.7 10 29.5 10C34.4 10 38.5 14 38.5 19.2C38.5 30.1 24 39 24 39Z" fill="url(#heartG1)" />
          <path d="M15 16.5C15 14.5 16.5 13 18.5 13" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'dumbbell':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="dbG1" x1="8" y1="14" x2="40" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect x="14" y="21.5" width="20" height="5" rx="2.5" fill="#cbd5e1" />
          <rect x="11" y="13" width="6" height="22" rx="3" fill="url(#dbG1)" />
          <rect x="6.5" y="16.5" width="5" height="15" rx="2.5" fill="#34d399" />
          <rect x="31" y="13" width="6" height="22" rx="3" fill="url(#dbG1)" />
          <rect x="36.5" y="16.5" width="5" height="15" rx="2.5" fill="#34d399" />
        </svg>
      );
    case 'sun':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="sunG1" x1="14" y1="14" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="9.5" fill="url(#sunG1)" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="22.4"
              y="6"
              width="3.2"
              height="5.5"
              rx="1.6"
              fill="#fbbf24"
              transform={`rotate(${deg} 24 24)`}
            />
          ))}
        </svg>
      );
  }
}

export function StreakFlameIcon({
  active = true,
  size = 20,
}: {
  active?: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="flameOuter" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? '#fde047' : '#64748b'} />
          <stop offset="50%" stopColor={active ? '#fb923c' : '#475569'} />
          <stop offset="100%" stopColor={active ? '#ef4444' : '#334155'} />
        </linearGradient>
      </defs>
      <path
        d="M12.6 2.5C13.2 5.6 10.6 7.5 10.6 10C9.4 9.2 8.7 7.8 8.7 6.3C6.3 8.1 5 11 5 13.7C5 17.8 8.1 21 12 21C15.9 21 19 17.8 19 13.7C19 9.5 16.5 5.4 12.6 2.5Z"
        fill="url(#flameOuter)"
        opacity={active ? 1 : 0.45}
      />
      {active && (
        <path
          d="M12.2 12.2C10.5 13.6 9.8 15.1 9.8 16.4C9.8 17.8 10.8 19 12.2 19C13.6 19 14.6 17.8 14.6 16.4C14.6 14.8 13.7 13.4 12.2 12.2Z"
          fill="#fef08a"
        />
      )}
    </svg>
  );
}

export function ArashAvatar({ size = 44 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-violet-300 via-indigo-200 to-purple-400 shadow-lg shadow-violet-500/20 ring-1 ring-white/25"
    >
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
        {/* Shoulders */}
        <path d="M12 64C12 50 20 44 32 44C44 44 52 50 52 64H12Z" fill="#6366f1" />
        <path d="M24 44C26 48 38 48 40 44" fill="#e0e7ff" />
        {/* Neck */}
        <rect x="27" y="36" width="10" height="10" rx="4" fill="#f1c29e" />
        {/* Face */}
        <rect x="19" y="14" width="26" height="27" rx="13" fill="#f7cfb0" />
        {/* Ears */}
        <circle cx="19" cy="28" r="3.2" fill="#f1c29e" />
        <circle cx="45" cy="28" r="3.2" fill="#f1c29e" />
        {/* Hair */}
        <path d="M18 25C18 15 24 10 33 10C41 10 47 15 46 25C44 21 41 19 36 19C30 19 24 20 18 25Z" fill="#1e1b2e" />
        <path d="M20 17C24 11 36 9 43 16" stroke="#312e81" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
        {/* Eyes */}
        <circle cx="26.5" cy="28" r="1.9" fill="#1e1b2e" />
        <circle cx="37.5" cy="28" r="1.9" fill="#1e1b2e" />
        <circle cx="27.1" cy="27.3" r="0.6" fill="#fff" />
        <circle cx="38.1" cy="27.3" r="0.6" fill="#fff" />
        {/* Brows */}
        <path d="M24 24.5C25.5 23.6 27.5 23.6 29 24.5" stroke="#1e1b2e" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M35 24.5C36.5 23.6 38.5 23.6 40 24.5" stroke="#1e1b2e" strokeWidth="1.5" strokeLinecap="round" />
        {/* Smile */}
        <path d="M28 33.8C30 35.8 34 35.8 36 33.8" stroke="#9a5d42" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}
