import { AnimatePresence, motion } from 'framer-motion';
import type { SpecialEventType } from '../engine/matgoEngine';

export interface ActiveCalligraphyEffect {
  id: number;
  type: SpecialEventType;
  title: string;
  subtitle?: string;
}

const EFFECT_STYLES: Record<
  SpecialEventType,
  { main: string; stroke: string; glow: string }
> = {
  JJOK: { main: '#10B981', stroke: '#064E3B', glow: 'rgba(16,185,129,0.55)' },
  PPEOK: { main: '#F59E0B', stroke: '#78350F', glow: 'rgba(245,158,11,0.55)' },
  PPEOK_EAT: { main: '#06B6D4', stroke: '#164E63', glow: 'rgba(6,182,212,0.55)' },
  TTADAK: { main: '#EC4899', stroke: '#831843', glow: 'rgba(236,72,153,0.55)' },
  PANSSEURI: { main: '#38BDF8', stroke: '#0C4A6E', glow: 'rgba(56,189,248,0.55)' },
  BOMB: { main: '#EF4444', stroke: '#7F1D1D', glow: 'rgba(239,68,68,0.65)' },
  SHAKE: { main: '#F97316', stroke: '#7C2D12', glow: 'rgba(249,115,22,0.55)' },
  BONUS_PI: { main: '#EAB308', stroke: '#713F12', glow: 'rgba(234,179,8,0.55)' },
  THREE_PPEOK: { main: '#EF4444', stroke: '#7F1D1D', glow: 'rgba(239,68,68,0.65)' },
  CHONGTONG: { main: '#EAB308', stroke: '#713F12', glow: 'rgba(234,179,8,0.65)' },
  NAGARI: { main: '#94A3B8', stroke: '#1E293B', glow: 'rgba(148,163,184,0.45)' },
  GO: { main: '#EF4444', stroke: '#7F1D1D', glow: 'rgba(239,68,68,0.6)' },
  STOP: { main: '#0284C7', stroke: '#0C4A6E', glow: 'rgba(2,132,199,0.6)' },
};

interface EffectOverlayProps {
  effect: ActiveCalligraphyEffect | null;
}

export function EffectOverlay({ effect }: EffectOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {effect && (
          <motion.div
            key={effect.id}
            initial={{ opacity: 0, scale: 0.45, rotate: -10 }}
            animate={{ opacity: 1, scale: 1.05, rotate: -3 }}
            exit={{ opacity: 0, scale: 1.25, y: -16 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            className="flex flex-col items-center"
            style={{
              filter: `drop-shadow(0 10px 24px ${EFFECT_STYLES[effect.type].glow})`,
            }}
          >
            <svg
              viewBox="0 0 280 120"
              className="w-56 sm:w-64 h-auto"
              aria-hidden="true"
            >
              {/* 붓터치 배경 배지 */}
              <path
                d="M24,62 Q40,22 140,18 Q242,16 258,56 Q266,94 148,104 Q32,108 24,62 Z"
                fill={EFFECT_STYLES[effect.type].main}
                stroke={EFFECT_STYLES[effect.type].stroke}
                strokeWidth="5"
              />
              <path
                d="M36,60 Q50,30 140,27 Q230,26 244,57"
                fill="none"
                stroke="#FEF08A"
                strokeOpacity="0.6"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <text
                x="140"
                y="74"
                textAnchor="middle"
                fontFamily="serif"
                fontSize="44"
                fontWeight="900"
                fill="#FFFFFF"
                stroke={EFFECT_STYLES[effect.type].stroke}
                strokeWidth="3"
                paintOrder="stroke"
              >
                {effect.title}
              </text>
            </svg>
            {effect.subtitle && (
              <span className="-mt-2 px-3 py-0.5 rounded-full bg-slate-950/85 border border-amber-300/60 text-xs font-bold text-amber-200">
                {effect.subtitle}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
