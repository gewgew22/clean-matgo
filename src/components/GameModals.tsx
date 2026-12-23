import { AnimatePresence, motion } from 'framer-motion';
import type {
  GameResult,
  PendingFloorChoice,
} from '../engine/matgoEngine';
import type { ScoreBreakdown } from '../engine/scoreCalculator';
import { HwatuCardView } from './HwatuCardView';

interface FloorChoiceModalProps {
  choice: PendingFloorChoice | null;
  onSelect: (cardId: string) => void;
}

export function FloorChoiceModal({ choice, onSelect }: FloorChoiceModalProps) {
  return (
    <AnimatePresence>
      {choice && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            className="w-full max-w-sm rounded-2xl border p-5 shadow-2xl text-center"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-2"
              style={{
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
              }}
            >
              <span className="material-symbols-outlined text-[15px]">touch_app</span>
              바닥 패 선택 ({choice.playedCard.month}월)
            </div>
            <h2
              className="text-lg font-bold mb-1"
              style={{ color: 'var(--color-text-primary)' }}
            >
              가져갈 패를 선택하세요
            </h2>
            <p
              className="text-xs mb-4"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {choice.source === 'hand' ? '낸 패' : '더미에서 나온 패'}:{' '}
              <strong>{choice.playedCard.name}</strong>
            </p>

            <div className="flex items-center justify-center gap-4">
              {choice.options.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelect(card.id)}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl border cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <HwatuCardView card={card} size="lg" />
                  <span
                    className="text-xs font-bold"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {card.name}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface GukjinModalProps {
  open: boolean;
  onDecide: (asPi: boolean) => void;
}

export function GukjinModal({ open, onDecide }: GukjinModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            className="w-full max-w-sm rounded-2xl border p-6 shadow-2xl text-center"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <h2
              className="text-lg font-bold mb-1.5"
              style={{ color: 'var(--color-text-primary)' }}
            >
              9월 국진 활용 선택
            </h2>
            <p
              className="text-xs mb-5"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              국진 술잔을 열끗(1장)으로 쓸지, 쌍피(피 2장)로 쓸지 선택하세요.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onDecide(true)}
                className="py-3 rounded-xl font-bold text-sm text-white cursor-pointer transition-all hover:opacity-90 active:scale-95"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                쌍피 (피 +2)
              </button>
              <button
                type="button"
                onClick={() => onDecide(false)}
                className="py-3 rounded-xl font-bold text-sm border cursor-pointer transition-all hover:opacity-85 active:scale-95"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                열끗 유지
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface GoStopModalProps {
  open: boolean;
  score: ScoreBreakdown;
  goCount: number;
  onDecide: (decision: 'go' | 'stop') => void;
}

export function GoStopModal({
  open,
  score,
  goCount,
  onDecide,
}: GoStopModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            className="w-full max-w-sm rounded-2xl border p-6 shadow-2xl text-center"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <span
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold mb-2"
              style={{
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
              }}
            >
              현재 {score.totalScore}점 달성! {goCount > 0 ? `(${goCount}고 중)` : ''}
            </span>
            <h2
              className="text-2xl font-extrabold mb-2"
              style={{ color: 'var(--color-text-primary)' }}
            >
              고? 스톱?
            </h2>
            <p
              className="text-xs mb-5 leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              광 {score.gwangScore} · 열끗 {score.yeolScore} · 띠{' '}
              {score.ttiScore} · 피 {score.piScore}점
              <br />
              {goCount + 1 >= 3
                ? `${goCount + 1}고 시 +${goCount + 1}점 및 ×${2 ** (goCount - 1)}배!`
                : `${goCount + 1}고 시 +${goCount + 1}점 보너스!`}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                id="btn-go"
                type="button"
                onClick={() => onDecide('go')}
                className="py-3.5 rounded-xl font-extrabold text-base text-white cursor-pointer transition-all hover:opacity-90 active:scale-95 shadow-md"
                style={{ backgroundColor: 'var(--color-error)' }}
              >
                고! ({goCount + 1}고)
              </button>
              <button
                id="btn-stop"
                type="button"
                onClick={() => onDecide('stop')}
                className="py-3.5 rounded-xl font-extrabold text-base text-white cursor-pointer transition-all hover:opacity-90 active:scale-95 shadow-md"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                스톱!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface GameResultModalProps {
  result: GameResult | null;
  playerMoney: number;
  onNextGame: () => void;
  onRefillMoney: () => void;
}

export function GameResultModal({
  result,
  playerMoney,
  onNextGame,
  onRefillMoney,
}: GameResultModalProps) {
  const isBankrupt = playerMoney <= 0;

  return (
    <AnimatePresence>
      {result && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="text-center mb-5">
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3 text-white"
                style={{
                  backgroundColor:
                    result.winner === 'player'
                      ? 'var(--color-success)'
                      : result.winner === 'ai'
                        ? 'var(--color-error)'
                        : 'var(--color-warning)',
                }}
              >
                <span className="material-symbols-outlined text-[28px]">
                  {result.winner === 'player'
                    ? 'emoji_events'
                    : result.winner === 'ai'
                      ? 'sentiment_dissatisfied'
                      : 'handshake'}
                </span>
              </div>
              <h2
                className="text-2xl font-extrabold mb-1"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {result.winner === 'player'
                  ? '승리!'
                  : result.winner === 'ai'
                    ? '패배'
                    : '나가리 (무승부)'}
              </h2>
              <p
                className="text-sm font-medium"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {result.message}
              </p>
            </div>

            {result.settlement && (
              <div
                className="rounded-xl p-4 border space-y-2.5 mb-5 text-sm"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex justify-between">
                  <span style={{ color: 'var(--color-text-muted)' }}>기본 점수</span>
                  <span className="font-bold">
                    {result.settlement.baseScore}점
                  </span>
                </div>
                {result.settlement.goBonusPoints > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-muted)' }}>
                      고 보너스
                    </span>
                    <span className="font-bold">
                      +{result.settlement.goBonusPoints}점
                    </span>
                  </div>
                )}
                {result.settlement.multipliers.length > 0 && (
                  <div className="pt-1.5 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div
                      className="text-xs mb-1.5"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      적용 배수 (총 ×{result.settlement.totalMultiplier})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {result.settlement.multipliers.map((m) => (
                        <span
                          key={m.key}
                          className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: 'var(--color-primary-light)',
                            color: 'var(--color-primary)',
                          }}
                        >
                          {m.label} ×{m.factor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div
                  className="flex justify-between pt-2 border-t text-base font-extrabold"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <span>최종 정산</span>
                  <span
                    style={{
                      color:
                        result.winner === 'player'
                          ? 'var(--color-success)'
                          : 'var(--color-error)',
                    }}
                  >
                    {result.winner === 'player' ? '+' : '-'}
                    {result.payout.toLocaleString()}원 ({result.settlement.finalScore}점)
                  </span>
                </div>
              </div>
            )}

            {!result.settlement && result.payout > 0 && (
              <div
                className="rounded-xl p-4 border mb-5 flex justify-between font-bold text-sm"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span>정산 금액 ({result.fixedScore}점)</span>
                <span
                  style={{
                    color:
                      result.winner === 'player'
                        ? 'var(--color-success)'
                        : 'var(--color-error)',
                  }}
                >
                  {result.winner === 'player' ? '+' : '-'}
                  {result.payout.toLocaleString()}원
                </span>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              {isBankrupt && (
                <button
                  type="button"
                  onClick={onRefillMoney}
                  className="w-full py-3 rounded-xl font-bold text-sm text-white cursor-pointer transition-all hover:opacity-90 active:scale-[0.98] inline-flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: 'var(--color-success)' }}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    savings
                  </span>
                  광고 없이 100,000원 즉시 리필하기
                </button>
              )}
              <button
                id="btn-next-game"
                type="button"
                onClick={onNextGame}
                className="w-full py-3 rounded-xl font-bold text-sm text-white cursor-pointer transition-all hover:opacity-90 active:scale-[0.98]"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                다음 판 시작
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
