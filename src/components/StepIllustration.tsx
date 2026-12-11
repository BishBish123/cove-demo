import React from 'react';
import type { ArtworkKey } from '../types';

interface Props {
  artworkKey: ArtworkKey;
  customPhotoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StepIllustration: React.FC<Props> = ({
  artworkKey,
  customPhotoUrl,
  size = 'md',
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? 'w-14 h-14 rounded-2xl'
      : size === 'lg'
      ? 'w-44 h-44 rounded-[28px]'
      : 'w-20 h-20 rounded-2xl';

  if (customPhotoUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-white shadow-sm ring-2 ring-white/90 shrink-0 ${dims} ${className}`}
      >
        <img
          src={customPhotoUrl}
          alt="Child's familiar item"
          className="w-full h-full object-cover"
        />
        {size === 'lg' && (
          <span className="absolute bottom-2 left-2 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
            My photo
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-white/85 shadow-sm ring-1 ring-slate-900/5 shrink-0 ${dims} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full">
        {artworkKey === 'backpack' && (
          <g>
            <rect width="120" height="120" fill="#F3EEFF" />
            <circle cx="96" cy="24" r="18" fill="#E3DAFF" />
            {/* Top handle */}
            <path
              d="M46 28 C46 16, 74 16, 74 28"
              fill="none"
              stroke="#312E81"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Main backpack body (Alex's red/indigo dino bag) */}
            <rect x="28" y="28" width="64" height="72" rx="22" fill="#E05353" />
            <rect x="28" y="28" width="64" height="32" rx="18" fill="#EC6A6A" />
            {/* Blue water bottle in side pocket */}
            <rect x="88" y="54" width="14" height="32" rx="6" fill="#38BDF8" />
            <rect x="91" y="48" width="8" height="7" rx="2" fill="#0284C7" />
            <path d="M86 68 H104 V88 C104 94, 96 96, 86 94 Z" fill="#C93F3F" opacity="0.85" />
            {/* Front zip pocket */}
            <rect x="38" y="64" width="44" height="28" rx="11" fill="#FEF3C7" />
            <line x1="42" y1="71" x2="78" y2="71" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 3" />
            {/* Cute little green dino badge */}
            <circle cx="60" cy="81" r="8" fill="#34D399" />
            <circle cx="62" cy="79" r="1.5" fill="#064E3B" />
            <path d="M55 83 Q60 87 65 83" fill="none" stroke="#064E3B" strokeWidth="1.8" strokeLinecap="round" />
            {/* Zipper pulls */}
            <circle cx="60" cy="56" r="4" fill="#FBBF24" />
          </g>
        )}

        {artworkKey === 'clothes' && (
          <g>
            <rect width="120" height="120" fill="#EDF4FF" />
            {/* Cozy blue t-shirt */}
            <path
              d="M36 28 L50 24 Q60 32 70 24 L84 28 L100 46 L88 58 L80 50 V94 H40 V50 L32 58 L20 46 Z"
              fill="#6366F1"
            />
            <path d="M50 24 Q60 35 70 24" fill="none" stroke="#C7D2FE" strokeWidth="4" strokeLinecap="round" />
            {/* Friendly star on chest */}
            <polygon
              points="60,48 63,56 71,56 65,61 67,69 60,64 53,69 55,61 49,56 57,56"
              fill="#FDE68A"
            />
          </g>
        )}

        {artworkKey === 'breakfast' && (
          <g>
            <rect width="120" height="120" fill="#FFF7E6" />
            {/* Place mat */}
            <ellipse cx="60" cy="92" rx="44" ry="12" fill="#BAE6FD" />
            {/* Spoon */}
            <path d="M84 30 L96 42 L74 66" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" fill="none" />
            <ellipse cx="92" cy="34" rx="9" ry="6" transform="rotate(-40 92 34)" fill="#CBD5E1" />
            {/* Bowl */}
            <path d="M24 58 H96 C94 84, 78 94, 60 94 C42 94, 26 84, 24 58 Z" fill="#4F46E5" />
            <ellipse cx="60" cy="58" rx="36" ry="11" fill="#FEF3C7" />
            {/* Berries & cereal */}
            <circle cx="48" cy="56" r="5" fill="#F43F5E" />
            <circle cx="63" cy="59" r="5" fill="#F59E0B" />
            <circle cx="74" cy="55" r="4.5" fill="#3B82F6" />
            <circle cx="56" cy="53" r="4" fill="#FBBF24" />
          </g>
        )}

        {artworkKey === 'teeth' && (
          <g>
            <rect width="120" height="120" fill="#E6FAF2" />
            {/* Toothbrush */}
            <rect
              x="20"
              y="66"
              width="78"
              height="12"
              rx="6"
              transform="rotate(-24 60 72)"
              fill="#10B981"
            />
            {/* Bristles */}
            <rect
              x="76"
              y="37"
              width="20"
              height="14"
              rx="4"
              transform="rotate(-24 86 44)"
              fill="#FFFFFF"
            />
            {/* Toothpaste swirl */}
            <path
              d="M72 42 Q80 28 92 34"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Sparkles */}
            <path d="M36 32 L39 40 L47 43 L39 46 L36 54 L33 46 L25 43 L33 40 Z" fill="#FBBF24" />
            <circle cx="94" cy="78" r="5" fill="#A7F3D0" />
            <circle cx="84" cy="88" r="3.5" fill="#6EE7B7" />
          </g>
        )}

        {artworkKey === 'shoes' && (
          <g>
            <rect width="120" height="120" fill="#EEF2FF" />
            {/* Sneaker */}
            <path
              d="M22 76 C22 60, 32 48, 44 48 L56 48 L66 60 L92 64 C100 66, 102 74, 100 82 H22 Z"
              fill="#4F46E5"
            />
            <rect x="20" y="80" width="82" height="11" rx="5.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            {/* Velcro straps */}
            <rect x="49" y="54" width="18" height="6" rx="3" fill="#FDE68A" />
            <rect x="57" y="63" width="18" height="6" rx="3" fill="#FDE68A" />
            <circle cx="36" cy="64" r="5" fill="#A5B4FC" />
          </g>
        )}

        {artworkKey === 'headphones' && (
          <g>
            <rect width="120" height="120" fill="#F3EEFF" />
            <path
              d="M28 66 C28 36, 92 36, 92 66"
              fill="none"
              stroke="#4F46E5"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <rect x="18" y="60" width="20" height="34" rx="10" fill="#6366F1" />
            <rect x="28" y="64" width="8" height="26" rx="4" fill="#C7D2FE" />
            <rect x="82" y="60" width="20" height="34" rx="10" fill="#6366F1" />
            <rect x="84" y="64" width="8" height="26" rx="4" fill="#C7D2FE" />
            {/* Calm sparkles */}
            <circle cx="60" cy="74" r="6" fill="#A7F3D0" />
            <circle cx="48" cy="84" r="3.5" fill="#FDE68A" />
            <circle cx="72" cy="84" r="3.5" fill="#FDE68A" />
          </g>
        )}

        {artworkKey === 'snack' && (
          <g>
            <rect width="120" height="120" fill="#FFF7ED" />
            {/* Apple */}
            <circle cx="48" cy="68" r="22" fill="#EF4444" />
            <circle cx="64" cy="68" r="22" fill="#EF4444" />
            <path d="M56 46 Q58 32 66 30" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="68" cy="36" rx="10" ry="5" transform="rotate(-20 68 36)" fill="#22C55E" />
            <circle cx="44" cy="58" r="4" fill="#FCA5A5" opacity="0.7" />
          </g>
        )}

        {artworkKey === 'grandma_car' && (
          <g>
            <rect width="120" height="120" fill="#E6FAF2" />
            {/* Friendly mint car */}
            <path d="M30 62 L40 42 H80 L90 62 Z" fill="#34D399" />
            <rect x="38" y="47" width="18" height="14" rx="4" fill="#E0F2FE" />
            <rect x="62" y="47" width="18" height="14" rx="4" fill="#E0F2FE" />
            <rect x="18" y="60" width="84" height="24" rx="10" fill="#10B981" />
            <circle cx="36" cy="86" r="10" fill="#1E293B" />
            <circle cx="36" cy="86" r="4" fill="#CBD5E1" />
            <circle cx="84" cy="86" r="10" fill="#1E293B" />
            <circle cx="84" cy="86" r="4" fill="#CBD5E1" />
            <circle cx="96" cy="70" r="4" fill="#FDE68A" />
          </g>
        )}

        {artworkKey === 'pajamas' && (
          <g>
            <rect width="120" height="120" fill="#EEF2FF" />
            <path
              d="M34 30 L50 26 Q60 34 70 26 L86 30 L98 48 L86 58 L80 50 V92 H40 V50 L34 58 L22 48 Z"
              fill="#312E81"
            />
            <circle cx="52" cy="52" r="3" fill="#FDE68A" />
            <circle cx="68" cy="46" r="2.5" fill="#FDE68A" />
            <circle cx="64" cy="68" r="3" fill="#FDE68A" />
            <circle cx="48" cy="76" r="2.5" fill="#FDE68A" />
            <path d="M68 78 A7 7 0 1 1 76 70 A5 5 0 1 0 68 78 Z" fill="#FDE68A" />
          </g>
        )}

        {artworkKey === 'storybook' && (
          <g>
            <rect width="120" height="120" fill="#FEF9E7" />
            {/* Open book */}
            <path d="M20 44 Q40 36 60 46 V92 Q40 82 20 90 Z" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <path d="M100 44 Q80 36 60 46 V92 Q80 82 100 90 Z" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            {/* Moon & stars floating above */}
            <path d="M54 28 A10 10 0 1 1 68 18 A8 8 0 1 0 54 28 Z" fill="#F59E0B" />
            <circle cx="78" cy="24" r="3" fill="#818CF8" />
            <circle cx="40" cy="24" r="2.5" fill="#34D399" />
            <line x1="29" y1="60" x2="50" y2="62" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <line x1="29" y1="70" x2="48" y2="72" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="62" x2="90" y2="60" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <line x1="72" y1="72" x2="90" y2="70" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {artworkKey === 'school' && (
          <g>
            <rect width="120" height="120" fill="#FFF7E6" />
            <polygon points="60,24 22,52 98,52" fill="#EF4444" />
            <rect x="28" y="52" width="64" height="44" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
            <rect x="52" y="68" width="16" height="28" rx="3" fill="#4F46E5" />
            <rect x="35" y="62" width="12" height="12" rx="2" fill="#93C5FD" />
            <rect x="73" y="62" width="12" height="12" rx="2" fill="#93C5FD" />
            <circle cx="60" cy="40" r="6" fill="#FFFFFF" />
          </g>
        )}

        {artworkKey === 'grocery' && (
          <g>
            <rect width="120" height="120" fill="#E6FAF2" />
            <path d="M24 54 H96 L88 90 H32 Z" fill="#10B981" />
            <path d="M40 54 L50 32 M80 54 L70 32" stroke="#047857" strokeWidth="5" strokeLinecap="round" />
            <circle cx="46" cy="48" r="8" fill="#EF4444" />
            <circle cx="62" cy="46" r="9" fill="#FBBF24" />
            <circle cx="76" cy="49" r="7" fill="#A78BFA" />
          </g>
        )}
      </svg>
    </div>
  );
};
