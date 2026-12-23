import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORY_LABELS, MONTH_META } from '../data/cards';
import type { HwatuCard } from '../types/game';
import { HwatuCardView } from './HwatuCardView';

interface CardDetailModalProps {
  card: HwatuCard | null;
  onClose: () => void;
}

export function CardDetailModal({ card, onClose }: CardDetailModalProps) {
  return (
    <AnimatePresence>
      {card && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3.5">
                <HwatuCardView card={card} size="lg" className="shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--color-primary-light)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      {MONTH_META[card.month].name}
                    </span>
                    <span
                      className="text-xs font-mono"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {card.id}
                    </span>
                  </div>
                  <h2
                    className="text-xl font-bold mb-1"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {card.name}
                  </h2>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {card.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="p-1.5 rounded-lg transition-colors cursor-pointer hover:opacity-80 shrink-0"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <span className="material-symbols-outlined text-[20px] block">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <div
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div
                  className="text-xs mb-0.5"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  기본 분류
                </div>
                <div
                  className="text-sm font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {CATEGORY_LABELS[card.category]} ({card.category})
                </div>
              </div>
              <div
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div
                  className="text-xs mb-0.5"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  피 환산 가치
                </div>
                <div
                  className="text-sm font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {card.piValue}장{card.isGukjin ? ' (쌍피 전환 시)' : ''}
                </div>
              </div>
            </div>

            <div
              className="mb-1.5 text-xs font-semibold"
              style={{ color: 'var(--color-text-muted)' }}
            >
              에셋 경로 & JSON 모델
            </div>
            <pre
              className="rounded-xl p-3 text-xs font-mono overflow-x-auto border max-h-48"
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {JSON.stringify(card, null, 2)}
            </pre>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
