import { motion } from 'framer-motion';
import {
  getCardAssetUrl,
  getCardBackAssetUrl,
  type CardAssetPackId,
} from '../assets/cardAssets';
import type { HwatuCard } from '../types/game';

export type CardSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<CardSize, string> = {
  xs: 'w-8 h-12',
  sm: 'w-11 h-[66px]',
  md: 'w-14 h-[84px] sm:w-16 sm:h-24',
  lg: 'w-20 h-[120px]',
};

interface HwatuCardViewProps {
  card?: HwatuCard;
  faceDown?: boolean;
  size?: CardSize;
  highlighted?: boolean;
  selected?: boolean;
  interactive?: boolean;
  assetPack?: CardAssetPackId;
  onClick?: () => void;
  className?: string;
}

export function HwatuCardView({
  card,
  faceDown = false,
  size = 'md',
  highlighted = false,
  selected = false,
  interactive = false,
  assetPack = 'svg-classic',
  onClick,
  className = '',
}: HwatuCardViewProps) {
  const src =
    faceDown || !card
      ? getCardBackAssetUrl(assetPack)
      : getCardAssetUrl(card.id, assetPack);

  const alt = faceDown || !card ? '화투패 뒷면' : `${card.month}월 ${card.name}`;

  const content = (
    <div
      className={`relative rounded-lg overflow-hidden select-none shadow-md transition-shadow duration-200 ${SIZE_CLASSES[size]} ${
        selected
          ? 'ring-2 ring-amber-300 shadow-lg shadow-amber-400/30'
          : highlighted
            ? 'ring-2 ring-emerald-300 shadow-md shadow-emerald-400/25'
            : ''
      } ${className}`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        loading="lazy"
        className="w-full h-full object-cover block"
      />
      {highlighted && !faceDown && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 shadow"
        />
      )}
    </div>
  );

  if (!interactive && !onClick) {
    return content;
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      animate={{ y: selected ? -8 : 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className="p-0 m-0 border-0 bg-transparent cursor-pointer focus:outline-none"
      aria-label={alt}
    >
      {content}
    </motion.button>
  );
}
