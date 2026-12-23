import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORY_LABELS } from '../data/cards';
import {
  canBombMonth,
  canShakeMonth,
  type MatgoGameState,
  type PlayerId,
} from '../engine/matgoEngine';
import { calculateScore } from '../engine/scoreCalculator';
import type { HwatuCard } from '../types/game';
import type { CapturedFilterKey } from './CapturedCardsModal';
import {
  EffectOverlay,
  type ActiveCalligraphyEffect,
} from './EffectOverlay';
import { HwatuCardView } from './HwatuCardView';

const DIFFICULTY_LABELS = {
  beginner: '초급',
  intermediate: '중급',
  advanced: '고급',
} as const;

interface GameTableViewProps {
  game: MatgoGameState;
  isDealing: boolean;
  shakeKey: number;
  activeEffect: ActiveCalligraphyEffect | null;
  onPlayCard: (cardId: string, options?: { bomb?: boolean; shake?: boolean }) => void;
  onUseBombToken: () => void;
  onNewGame: () => void;
  onRefillMoney: () => void;
  onInspectCard: (card: HwatuCard) => void;
  onOpenCapturedViewer: (owner: PlayerId, category?: CapturedFilterKey) => void;
}

interface CapturedZoneProps {
  owner: PlayerId;
  label: string;
  gwang: HwatuCard[];
  yeol: HwatuCard[];
  tti: HwatuCard[];
  pi: HwatuCard[];
  piDisplayCount: number;
  onOpenViewer: (owner: PlayerId, category?: CapturedFilterKey) => void;
}

function CapturedZone({
  owner,
  label,
  gwang,
  yeol,
  tti,
  pi,
  piDisplayCount,
  onOpenViewer,
}: CapturedZoneProps) {
  const groups = [
    { key: 'gwang' as const, label: CATEGORY_LABELS.gwang, cards: gwang, count: gwang.length },
    { key: 'yeol' as const, label: CATEGORY_LABELS.yeol, cards: yeol, count: yeol.length },
    { key: 'tti' as const, label: CATEGORY_LABELS.tti, cards: tti, count: tti.length },
    { key: 'pi' as const, label: CATEGORY_LABELS.pi, cards: pi, count: piDisplayCount },
  ];

  const totalCards = gwang.length + yeol.length + tti.length + pi.length;
  const MAX_VISIBLE = 4;

  return (
    <div
      aria-label={label}
      className="rounded-xl bg-black/25 px-2 py-1.5 border border-white/10 space-y-1"
    >
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[10px] font-semibold text-emerald-100/75">
          {label} ({totalCards}장)
        </span>
        <button
          type="button"
          onClick={() => onOpenViewer(owner, 'all')}
          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-amber-200 cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined text-[13px]">zoom_in</span>
          <span>크게보기</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {groups.map((g) => {
          const overflow = Math.max(0, g.cards.length - MAX_VISIBLE);
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => onOpenViewer(owner, g.key)}
              title={`${label} - ${g.label} 크게보기`}
              className="min-w-0 text-left rounded-lg p-1 -m-0.5 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-[10px] text-emerald-100/80 mb-1 px-0.5">
                <span>{g.label}</span>
                <span className="font-bold text-amber-200">{g.count}</span>
              </div>
              <div className="relative flex items-center -space-x-5 min-h-[48px] px-0.5 overflow-hidden">
                {g.cards.length === 0 ? (
                  <div className="w-8 h-12 rounded-md border border-dashed border-white/15 bg-black/15" />
                ) : (
                  g.cards.slice(-MAX_VISIBLE).map((card) => (
                    <HwatuCardView key={card.id} card={card} size="xs" />
                  ))
                )}
                {overflow > 0 && (
                  <span className="absolute right-0.5 bottom-0.5 px-1.5 py-0.2 rounded-full bg-slate-950/90 border border-amber-300/60 text-[9px] font-extrabold text-amber-200 shadow">
                    +{overflow}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function GameTableView({
  game,
  isDealing,
  shakeKey,
  activeEffect,
  onPlayCard,
  onUseBombToken,
  onNewGame,
  onRefillMoney,
  onInspectCard,
  onOpenCapturedViewer,
}: GameTableViewProps) {
  const [showMatchHint, setShowMatchHint] = useState(true);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const player = game.players.player;
  const ai = game.players.ai;

  const playerScore = useMemo(
    () =>
      calculateScore(player.captured, {
        gukjinAsPi: player.gukjinAsPi,
        autoOptimizeGukjin: game.settings.autoGukjinToPi,
      }),
    [player.captured, player.gukjinAsPi, game.settings.autoGukjinToPi]
  );

  const aiScore = useMemo(
    () =>
      calculateScore(ai.captured, {
        gukjinAsPi: ai.gukjinAsPi,
        autoOptimizeGukjin: game.settings.autoGukjinToPi,
      }),
    [ai.captured, ai.gukjinAsPi, game.settings.autoGukjinToPi]
  );

  const floorMonthSet = useMemo(
    () => new Set(game.floor.map((c) => c.month)),
    [game.floor]
  );

  const isPlayerTurn =
    game.phase === 'PLAYER_TURN' && game.turn === 'player';

  const selectedCard = useMemo(
    () => player.hand.find((c) => c.id === selectedCardId) ?? null,
    [player.hand, selectedCardId]
  );

  const canBombSelected =
    selectedCard !== null &&
    canBombMonth(player.hand, game.floor, selectedCard.month);
  const canShakeSelected =
    selectedCard !== null &&
    canShakeMonth(player.hand, game.floor, selectedCard.month);

  const handleHandTap = (card: HwatuCard) => {
    if (!isPlayerTurn) return;

    if (card.isBonus) {
      setSelectedCardId(null);
      onPlayCard(card.id);
      return;
    }

    const specialCapable =
      canBombMonth(player.hand, game.floor, card.month) ||
      canShakeMonth(player.hand, game.floor, card.month);

    if (specialCapable && selectedCardId !== card.id) {
      setSelectedCardId(card.id);
      return;
    }

    setSelectedCardId(null);
    onPlayCard(card.id);
  };

  const latestEvent =
    game.lastEvents.length > 0
      ? game.lastEvents[game.lastEvents.length - 1]
      : null;

  return (
    <div className="flex flex-col items-center w-full">
      {/* 스마트폰 세로 비율(9:16 ~ 9:20) 최적화 게임 테이블 + 타격감 화면 흔들림 */}
      <motion.div
        key={shakeKey > 0 ? `shake-${shakeKey}` : 'stable'}
        animate={
          shakeKey > 0
            ? { x: [0, -7, 7, -5, 5, -2, 0], y: [0, 3, -3, 2, -2, 0] }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.36, ease: 'easeOut' }}
        className="w-full max-w-[460px] rounded-[28px] overflow-hidden border border-emerald-950/60 shadow-2xl matgo-felt text-white flex flex-col relative"
      >
        {/* 중앙 캘리그라피 타격감 배지 오버레이 */}
        <EffectOverlay effect={activeEffect} />

        {/* ==================== 상단: AI 상대방 영역 ==================== */}
        <section
          aria-label="상대방 AI 영역"
          className="px-3 pt-3 pb-2 space-y-2 border-b border-white/10 bg-black/15"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${
                  game.turn === 'ai' && game.phase === 'AI_TURN'
                    ? 'bg-amber-400/25 border-amber-300 animate-pulse'
                    : 'bg-emerald-950/80 border-emerald-400/40'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-emerald-300">
                  smart_toy
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight flex items-center gap-1">
                  <span>AI ({DIFFICULTY_LABELS[game.settings.aiDifficulty]})</span>
                  {ai.goCount > 0 && (
                    <span className="text-[10px] px-1.5 rounded bg-rose-500 text-white">
                      {ai.goCount}고
                    </span>
                  )}
                  {ai.shakeCount > 0 && (
                    <span className="text-[10px] px-1.5 rounded bg-amber-400 text-slate-950">
                      ×{2 ** ai.shakeCount}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-emerald-200/80">
                  {ai.money.toLocaleString()}원
                </div>
              </div>
            </div>

            {/* AI 보유 패 뒷면 */}
            <div className="flex items-center -space-x-5 pr-1">
              {ai.hand.map((c) => (
                <HwatuCardView key={c.id} faceDown size="xs" />
              ))}
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-black/35 border border-white/10 text-right shrink-0">
              <div className="text-[9px] text-emerald-200/75 leading-none">
                점수
              </div>
              <div className="text-sm font-extrabold text-amber-300 leading-tight">
                {aiScore.totalScore}점
              </div>
            </div>
          </div>

          <CapturedZone
            owner="ai"
            label="AI 획득 패"
            gwang={ai.captured.gwang}
            yeol={ai.captured.yeol}
            tti={ai.captured.tti}
            pi={ai.captured.pi}
            piDisplayCount={aiScore.piCount}
            onOpenViewer={onOpenCapturedViewer}
          />
        </section>

        {/* ==================== 중단: 중앙 패 더미 & 바닥 패 ==================== */}
        <section
          aria-label="중앙 바닥 패 영역"
          className="flex-1 px-3 py-3.5 flex flex-col justify-center gap-3 min-h-[250px] relative"
        >
          <div className="flex items-center justify-between text-[11px] text-emerald-100/85 px-1">
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-amber-300">
                layers
              </span>
              바닥 {game.floor.length}장 · 더미 {game.deck.length}장
            </span>
            <div className="flex items-center gap-1.5">
              {game.nagariMultiplier > 1 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/85 text-[10px] font-bold">
                  나가리 ×{game.nagariMultiplier}
                </span>
              )}
              <span className="text-[10px] text-emerald-200/85 font-semibold">
                {game.phase === 'AI_TURN' ? 'AI 차례...' : '내 차례'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* 중앙 패 더미 + 직전 오픈 패 프리뷰 */}
            <div className="relative shrink-0 flex flex-col items-center gap-1.5">
              <div className="relative">
                {game.deck.length > 1 && (
                  <div className="absolute top-1 left-1 opacity-55">
                    <HwatuCardView faceDown size="md" />
                  </div>
                )}
                <div className="relative">
                  {game.deck.length > 0 ? (
                    <HwatuCardView faceDown size="md" />
                  ) : (
                    <div className="w-14 h-[84px] sm:w-16 sm:h-24 rounded-lg border border-dashed border-white/25 bg-black/20 flex items-center justify-center text-[10px] text-emerald-200/60">
                      비어있음
                    </div>
                  )}
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-950/90 border border-amber-300/60 text-[11px] font-extrabold text-amber-300 shadow">
                    {game.deck.length}
                  </span>
                </div>
              </div>

              {game.lastFlippedCard ? (
                <motion.div
                  key={`${game.turnNumber}-${game.lastFlippedCard.id}`}
                  initial={{ opacity: 0, rotateY: 90, scale: 0.7 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className="mt-2 flex flex-col items-center"
                >
                  <HwatuCardView
                    card={game.lastFlippedCard}
                    size="xs"
                    interactive
                    onClick={() => onInspectCard(game.lastFlippedCard!)}
                  />
                  <span className="text-[9px] text-emerald-200/75 mt-0.5">
                    직전 오픈
                  </span>
                </motion.div>
              ) : (
                <span className="mt-1 text-[10px] text-emerald-100/75">더미</span>
              )}
            </div>

            {/* 바닥 패 그리드 */}
            <div className="flex-1 grid grid-cols-4 gap-2 justify-items-center">
              <AnimatePresence>
                {game.floor.map((card) => {
                  const isMatchedWithSelected =
                    selectedCard !== null && selectedCard.month === card.month;
                  return (
                    <motion.div
                      key={card.id}
                      layout
                      initial={{ opacity: 0, scale: 0.72, y: -14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.65, y: 10 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    >
                      <HwatuCardView
                        card={card}
                        size="sm"
                        selected={isMatchedWithSelected}
                        interactive
                        onClick={() => onInspectCard(card)}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* 특수 이벤트 / 안내 배너 */}
          <div className="min-h-[30px] flex items-center justify-center">
            {selectedCard && (canBombSelected || canShakeSelected) ? (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/75 border border-amber-300/60 text-xs">
                <span className="font-bold text-amber-200">
                  {selectedCard.month}월 3장 보유!
                </span>
                {canBombSelected && (
                  <button
                    type="button"
                    onClick={() => {
                      onPlayCard(selectedCard.id, { bomb: true });
                      setSelectedCardId(null);
                    }}
                    className="px-2.5 py-0.5 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-extrabold cursor-pointer"
                  >
                    폭탄!
                  </button>
                )}
                {canShakeSelected && (
                  <button
                    type="button"
                    onClick={() => {
                      onPlayCard(selectedCard.id, { shake: true });
                      setSelectedCardId(null);
                    }}
                    className="px-2.5 py-0.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold cursor-pointer"
                  >
                    흔들기!
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onPlayCard(selectedCard.id);
                    setSelectedCardId(null);
                  }}
                  className="px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  일반 내기
                </button>
              </div>
            ) : latestEvent ? (
              <motion.div
                key={`${game.turnNumber}-${latestEvent.type}-${latestEvent.label}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 border border-amber-300/40 text-xs font-bold text-amber-200"
              >
                <span className="material-symbols-outlined text-[15px] text-amber-300">
                  auto_awesome
                </span>
                {latestEvent.label}
              </motion.div>
            ) : (
              <span className="text-[11px] text-emerald-100/70">
                손패를 탭하여 패를 내세요 (초록 점 = 바닥 매칭 가능)
              </span>
            )}
          </div>
        </section>

        {/* ==================== 하단: 플레이어 영역 ==================== */}
        <section
          aria-label="내 플레이어 영역"
          className="px-3 pt-2.5 pb-3.5 space-y-2.5 border-t border-white/10 bg-black/20"
        >
          <CapturedZone
            owner="player"
            label="내 획득 패"
            gwang={player.captured.gwang}
            yeol={player.captured.yeol}
            tti={player.captured.tti}
            pi={player.captured.pi}
            piDisplayCount={playerScore.piCount}
            onOpenViewer={onOpenCapturedViewer}
          />

          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${
                  isPlayerTurn
                    ? 'bg-sky-400/30 border-sky-300'
                    : 'bg-sky-500/15 border-sky-300/40'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-sky-200">
                  person
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight flex items-center gap-1">
                  <span>나</span>
                  {player.goCount > 0 && (
                    <span className="text-[10px] px-1.5 rounded bg-rose-500 text-white">
                      {player.goCount}고
                    </span>
                  )}
                  {player.shakeCount > 0 && (
                    <span className="text-[10px] px-1.5 rounded bg-amber-400 text-slate-950">
                      ×{2 ** player.shakeCount}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-emerald-200/80 flex items-center gap-1">
                  <span>{player.money.toLocaleString()}원</span>
                  {player.money <= 0 && (
                    <button
                      type="button"
                      onClick={onRefillMoney}
                      className="underline text-amber-300 cursor-pointer"
                    >
                      무료리필
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {player.bombTokens > 0 && isPlayerTurn && (
                <button
                  type="button"
                  onClick={onUseBombToken}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500 hover:bg-rose-400 text-white cursor-pointer transition-all active:scale-95"
                >
                  공패 ({player.bombTokens})
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowMatchHint((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                  showMatchHint
                    ? 'bg-emerald-500/30 border-emerald-300/60 text-emerald-100'
                    : 'bg-black/25 border-white/15 text-emerald-200/70'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]">
                  lightbulb
                </span>
                힌트
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCardId(null);
                  onNewGame();
                }}
                disabled={isDealing}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/90 hover:bg-amber-400 text-slate-950 cursor-pointer transition-all active:scale-95 disabled:opacity-60"
              >
                <span
                  className={`material-symbols-outlined text-[14px] ${
                    isDealing ? 'animate-spin' : ''
                  }`}
                >
                  {isDealing ? 'progress_activity' : 'shuffle'}
                </span>
                새 판
              </button>

              <div className="px-2.5 py-1 rounded-lg bg-black/35 border border-white/10 text-right">
                <div className="text-[9px] text-emerald-200/75 leading-none">
                  점수
                </div>
                <div className="text-sm font-extrabold text-amber-300 leading-tight">
                  {playerScore.totalScore}점
                </div>
              </div>
            </div>
          </div>

          {/* 내 손패 (5×2 2열 배치, 한 손 엄지 터치 최적화) */}
          <div
            className={`grid grid-cols-5 gap-2 justify-items-center pt-1 transition-opacity ${
              isPlayerTurn ? 'opacity-100' : 'opacity-65 pointer-events-none'
            }`}
          >
            {player.hand.map((card) => {
              const canMatch = card.isBonus || floorMonthSet.has(card.month);
              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 25 }}
                >
                  <HwatuCardView
                    card={card}
                    size="md"
                    highlighted={showMatchHint && canMatch}
                    selected={selectedCardId === card.id}
                    interactive={isPlayerTurn}
                    onClick={() => handleHandTap(card)}
                  />
                </motion.div>
              );
            })}
          </div>
        </section>
      </motion.div>
    </div>
  );
}
