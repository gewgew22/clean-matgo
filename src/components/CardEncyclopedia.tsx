import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORY_LABELS, HWATU_CARDS, MONTH_META } from '../data/cards';
import type {
  CardCategory,
  CardSpecialTag,
  HwatuCard,
  HwatuMonth,
} from '../types/game';
import { HwatuCardView } from './HwatuCardView';

const SPECIAL_TAG_LABELS: Record<CardSpecialTag, string> = {
  'bi-gwang': '비광',
  godori: '고도리',
  gukjin: '국진',
  hongdan: '홍단',
  cheongdan: '청단',
  chodan: '초단',
  'double-pi': '쌍피',
  'triple-pi': '삼피',
  'bonus-pi': '보너스피',
};

const ALL_MONTHS: HwatuMonth[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0];
const ALL_CATEGORIES: CardCategory[] = ['gwang', 'yeol', 'tti', 'pi', 'bonus'];
const ALL_TAGS: CardSpecialTag[] = [
  'godori',
  'hongdan',
  'cheongdan',
  'chodan',
  'bi-gwang',
  'gukjin',
  'double-pi',
  'triple-pi',
  'bonus-pi',
];

interface CardEncyclopediaProps {
  onSelectCard: (card: HwatuCard) => void;
  onResetNotice: () => void;
}

export function CardEncyclopedia({
  onSelectCard,
  onResetNotice,
}: CardEncyclopediaProps) {
  const [selectedCategory, setSelectedCategory] = useState<CardCategory | 'all'>(
    'all'
  );
  const [selectedMonth, setSelectedMonth] = useState<HwatuMonth | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<CardSpecialTag | 'all'>('all');

  const categoryCounts = useMemo(() => {
    return {
      gwang: HWATU_CARDS.filter((c) => c.category === 'gwang').length,
      yeol: HWATU_CARDS.filter((c) => c.category === 'yeol').length,
      tti: HWATU_CARDS.filter((c) => c.category === 'tti').length,
      pi: HWATU_CARDS.filter((c) => c.category === 'pi').length,
      bonus: HWATU_CARDS.filter((c) => c.category === 'bonus').length,
    };
  }, []);

  const filteredCards = useMemo(() => {
    return HWATU_CARDS.filter((card) => {
      if (selectedCategory !== 'all' && card.category !== selectedCategory) {
        return false;
      }
      if (selectedMonth !== 'all' && card.month !== selectedMonth) {
        return false;
      }
      if (selectedTag !== 'all' && !card.tags.includes(selectedTag)) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, selectedMonth, selectedTag]);

  const hasActiveFilter =
    selectedCategory !== 'all' ||
    selectedMonth !== 'all' ||
    selectedTag !== 'all';

  return (
    <div className="space-y-6">
      {/* 분류별 요약 카드 */}
      <section aria-label="화투패 분류별 통계">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ALL_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            const iconMap: Record<CardCategory, string> = {
              gwang: 'wb_sunny',
              yeol: 'cruelty_free',
              tti: 'bookmark',
              pi: 'eco',
              bonus: 'stars',
            };
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setSelectedCategory((prev) =>
                    prev === category ? 'all' : category
                  )
                }
                className="text-left rounded-2xl p-4 border cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--color-primary-light)'
                    : 'var(--color-surface)',
                  borderColor: isSelected
                    ? 'var(--color-primary)'
                    : 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {CATEGORY_LABELS[category]}
                  </span>
                  <span
                    className="material-symbols-outlined text-[19px]"
                    style={{
                      color: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-text-muted)',
                    }}
                  >
                    {iconMap[category]}
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {categoryCounts[category]}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    장
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 필터 바 */}
      <section
        aria-label="화투패 필터"
        className="rounded-2xl p-4 border space-y-3"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ color: 'var(--color-primary)' }}
            >
              filter_list
            </span>
            <span>월별 / 특수 속성 필터</span>
            <span
              className="ml-1 text-xs font-medium px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {filteredCards.length} / {HWATU_CARDS.length}장
            </span>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedMonth('all');
                setSelectedTag('all');
                onResetNotice();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg cursor-pointer transition-colors hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="material-symbols-outlined text-[15px]">
                restart_alt
              </span>
              필터 초기화
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedMonth('all')}
            className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors border"
            style={{
              backgroundColor:
                selectedMonth === 'all'
                  ? 'var(--color-primary)'
                  : 'var(--color-bg)',
              borderColor:
                selectedMonth === 'all'
                  ? 'var(--color-primary)'
                  : 'var(--color-border)',
              color:
                selectedMonth === 'all'
                  ? '#FFFFFF'
                  : 'var(--color-text-secondary)',
            }}
          >
            전체
          </button>
          {ALL_MONTHS.map((m) => {
            const active = selectedMonth === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMonth((prev) => (prev === m ? 'all' : m))}
                className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors border"
                style={{
                  backgroundColor: active
                    ? 'var(--color-primary)'
                    : 'var(--color-bg)',
                  borderColor: active
                    ? 'var(--color-primary)'
                    : 'var(--color-border)',
                  color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
                }}
              >
                {m === 0 ? '보너스' : `${m}월`}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ALL_TAGS.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setSelectedTag((prev) => (prev === tag ? 'all' : tag))
                }
                className="px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors border"
                style={{
                  backgroundColor: active
                    ? 'var(--color-primary-light)'
                    : 'var(--color-bg)',
                  borderColor: active
                    ? 'var(--color-primary)'
                    : 'var(--color-border)',
                  color: active
                    ? 'var(--color-primary)'
                    : 'var(--color-text-secondary)',
                }}
              >
                #{SPECIAL_TAG_LABELS[tag]}
              </button>
            );
          })}
        </div>
      </section>

      {/* 50장 카드 리스트 (커스텀 SVG 미리보기 포함) */}
      <section aria-label="화투패 도감 목록">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredCards.map((card) => (
            <motion.button
              key={card.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              type="button"
              onClick={() => onSelectCard(card)}
              className="text-left rounded-2xl p-3.5 border cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex items-center gap-3.5"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <HwatuCardView card={card} size="md" className="shrink-0" />

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full truncate"
                    style={{
                      backgroundColor: 'var(--color-primary-light)',
                      color: 'var(--color-primary)',
                    }}
                  >
                    {MONTH_META[card.month].name}
                  </span>
                  <span
                    className="text-[11px] font-mono shrink-0"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {card.id}
                  </span>
                </div>

                <h2
                  className="text-sm font-bold truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {card.name}
                </h2>
                <p
                  className="text-xs line-clamp-2 leading-snug"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {card.description}
                </p>

                <div className="flex flex-wrap gap-1 pt-0.5">
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {CATEGORY_LABELS[card.category]}
                  </span>
                  {card.piValue > 0 && (
                    <span
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--color-bg)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      피 {card.piValue}
                    </span>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
}
