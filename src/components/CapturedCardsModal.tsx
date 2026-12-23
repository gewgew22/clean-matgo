import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORY_LABELS } from '../data/cards';
import type { MatgoGameState, PlayerId } from '../engine/matgoEngine';
import { calculateScore } from '../engine/scoreCalculator';
import type { HwatuCard } from '../types/game';
import { HwatuCardView } from './HwatuCardView';

export type CapturedFilterKey = 'all' | 'gwang' | 'yeol' | 'tti' | 'pi';

interface CapturedCardsModalProps {
  open: boolean;
  game: MatgoGameState;
  initialOwner: PlayerId;
  initialCategory?: CapturedFilterKey;
  onClose: () => void;
  onInspectCard: (card: HwatuCard) => void;
}

const FILTER_TABS: { key: CapturedFilterKey; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'gwang', label: CATEGORY_LABELS.gwang },
  { key: 'yeol', label: CATEGORY_LABELS.yeol },
  { key: 'tti', label: CATEGORY_LABELS.tti },
  { key: 'pi', label: CATEGORY_LABELS.pi },
];

export function CapturedCardsModal({
  open,
  game,
  initialOwner,
  initialCategory = 'all',
  onClose,
  onInspectCard,
}: CapturedCardsModalProps) {
  const [owner, setOwner] = useState<PlayerId>(initialOwner);
  const [categoryFilter, setCategoryFilter] =
    useState<CapturedFilterKey>(initialCategory);

  // 모달이 새로 열릴 때 초기 소유자/카테고리 동기화
  const [lastOpenKey, setLastOpenKey] = useState<string>('');
  const currentOpenKey = open ? `${initialOwner}-${initialCategory}` : '';
  if (open && currentOpenKey !== lastOpenKey) {
    setLastOpenKey(currentOpenKey);
    setOwner(initialOwner);
    setCategoryFilter(initialCategory);
  }

  const targetPlayer = game.players[owner];

  const score = useMemo(
    () =>
      calculateScore(targetPlayer.captured, {
        gukjinAsPi: targetPlayer.gukjinAsPi,
        autoOptimizeGukjin: game.settings.autoGukjinToPi,
      }),
    [
      targetPlayer.captured,
      targetPlayer.gukjinAsPi,
      game.settings.autoGukjinToPi,
    ]
  );

  const sections = useMemo(() => {
    const all = [
      {
        key: 'gwang' as const,
        label: CATEGORY_LABELS.gwang,
        cards: targetPlayer.captured.gwang,
        countText: `${score.gwangCount}장`,
        scoreText: score.gwangScore > 0 ? `${score.gwangScore}점` : null,
      },
      {
        key: 'yeol' as const,
        label: CATEGORY_LABELS.yeol,
        cards: targetPlayer.captured.yeol,
        countText: `${score.yeolCount}장`,
        scoreText: score.yeolScore > 0 ? `${score.yeolScore}점` : null,
      },
      {
        key: 'tti' as const,
        label: CATEGORY_LABELS.tti,
        cards: targetPlayer.captured.tti,
        countText: `${score.ttiCount}장`,
        scoreText: score.ttiScore > 0 ? `${score.ttiScore}점` : null,
      },
      {
        key: 'pi' as const,
        label: CATEGORY_LABELS.pi,
        cards: targetPlayer.captured.pi,
        countText: `${score.piCount}피 (${targetPlayer.captured.pi.length}장)`,
        scoreText: score.piScore > 0 ? `${score.piScore}점` : null,
      },
    ];
    if (categoryFilter === 'all') return all;
    return all.filter((s) => s.key === categoryFilter);
  }, [categoryFilter, score, targetPlayer.captured]);

  const specialBadges: string[] = [];
  if (score.hasGodori) specialBadges.push('고도리 +5');
  if (score.hasHongdan) specialBadges.push('홍단 +3');
  if (score.hasCheongdan) specialBadges.push('청단 +3');
  if (score.hasChodan) specialBadges.push('초단 +3');
  if (score.gukjinUsedAsPi) specialBadges.push('국진→쌍피');

  const totalCardCount =
    targetPlayer.captured.gwang.length +
    targetPlayer.captured.yeol.length +
    targetPlayer.captured.tti.length +
    targetPlayer.captured.pi.length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            {/* 모달 상단 헤더 */}
            <div
              className="flex items-center justify-between gap-2 px-5 py-3.5 border-b"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ color: 'var(--color-primary)' }}
                >
                  zoom_in
                </span>
                <h2
                  className="text-base font-bold truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  획득한 패 크게보기
                </h2>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: 'var(--color-primary-light)',
                    color: 'var(--color-primary)',
                  }}
                >
                  총 {totalCardCount}장 · {score.totalScore}점
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="p-1.5 rounded-lg cursor-pointer transition-colors hover:opacity-80 shrink-0"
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

            {/* 소유자 전환(나 / AI) + 카테고리 필터 바 */}
            <div
              className="px-5 py-3 border-b space-y-2.5"
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex p-1 rounded-xl border"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  {(
                    [
                      { id: 'player', label: '내 획득 패' },
                      { id: 'ai', label: 'AI 획득 패' },
                    ] as const
                  ).map((item) => {
                    const active = owner === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setOwner(item.id)}
                        className="px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all"
                        style={{
                          backgroundColor: active
                            ? 'var(--color-surface)'
                            : 'transparent',
                          color: active
                            ? 'var(--color-primary)'
                            : 'var(--color-text-secondary)',
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {specialBadges.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {specialBadges.map((b) => (
                      <span
                        key={b}
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--color-primary-light)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {FILTER_TABS.map((tab) => {
                  const active = categoryFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCategoryFilter(tab.key)}
                      className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--color-primary)'
                          : 'var(--color-surface)',
                        borderColor: active
                          ? 'var(--color-primary)'
                          : 'var(--color-border)',
                        color: active
                          ? '#FFFFFF'
                          : 'var(--color-text-secondary)',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 전체 획득 패 그리드 (겹침 없이 크게 보기) */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {sections.map((section) => (
                <section key={section.key} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3
                        className="text-sm font-bold"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {section.label}
                      </h3>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {section.countText}
                      </span>
                    </div>
                    {section.scoreText && (
                      <span
                        className="text-xs font-extrabold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--color-primary-light)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        +{section.scoreText}
                      </span>
                    )}
                  </div>

                  {section.cards.length === 0 ? (
                    <div
                      className="rounded-xl border border-dashed py-5 text-center text-xs"
                      style={{
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      획득한 {section.label} 패가 없습니다.
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 justify-items-center">
                      {section.cards.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => onInspectCard(card)}
                          className="flex flex-col items-center gap-1 p-1.5 rounded-xl border cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md"
                          style={{
                            backgroundColor: 'var(--color-bg)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <HwatuCardView card={card} size="md" />
                          <span
                            className="text-[10px] font-semibold truncate max-w-[68px]"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {card.month === 0
                              ? card.name
                              : `${card.month}월 ${card.name.replace(`${card.monthName} `, '')}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
