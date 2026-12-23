import { AnimatePresence, motion } from 'framer-motion';
import type { AIDifficulty, RuleSettings } from '../types/game';
import type { PlayerStats } from '../utils/storage';

interface SettingsModalProps {
  open: boolean;
  settings: RuleSettings;
  stats: PlayerStats;
  onUpdateSettings: (patch: Partial<RuleSettings>) => void;
  onResetStats: () => void;
  onClose: () => void;
}

const DIFFICULTY_OPTIONS: { id: AIDifficulty; label: string; desc: string }[] = [
  { id: 'beginner', label: '초급', desc: '무작위 패 제출' },
  { id: 'intermediate', label: '중급', desc: '매칭·고득점 우선' },
  { id: 'advanced', label: '고급', desc: '상대 고도리 방어' },
];

export function SettingsModal({
  open,
  settings,
  stats,
  onUpdateSettings,
  onResetStats,
  onClose,
}: SettingsModalProps) {
  const totalGames = stats.wins + stats.losses + stats.draws;
  const winRate =
    totalGames > 0 ? Math.round((stats.wins / totalGames) * 100) : 0;

  const toggles: {
    key: keyof RuleSettings;
    label: string;
    desc: string;
    value: boolean;
  }[] = [
    {
      key: 'useBonusCards',
      label: '보너스피 2장 사용 (50장)',
      desc: '쌍피·삼피 보너스패 포함 (다음 판부터 적용)',
      value: settings.useBonusCards,
    },
    {
      key: 'autoGukjinToPi',
      label: '9월 국진 자동 최적화',
      desc: '끄면 획득 시 열끗/쌍피를 직접 선택',
      value: settings.autoGukjinToPi,
    },
    {
      key: 'threePpeokWin',
      label: '3뻑 즉시 승리',
      desc: '한 판에 뻑 3회 달성 시 7점 즉시 승리',
      value: settings.threePpeokWin,
    },
    {
      key: 'chongtongWin',
      label: '총통 즉시 승리',
      desc: '초기 손패 같은 월 4장 시 10점 즉시 승리',
      value: settings.chongtongWin,
    },
    {
      key: 'nagariDouble',
      label: '나가리 다음 판 2배',
      desc: '무승부 종료 시 다음 판 점수 2배 누적',
      value: settings.nagariDouble,
    },
    {
      key: 'soundEnabled',
      label: '신디사이저 효과음',
      desc: '화투패 타격음 및 특수 이벤트 효과음',
      value: settings.soundEnabled,
    },
    {
      key: 'vibrationEnabled',
      label: '진동 피드백',
      desc: 'Android 진동 지원 (iOS는 화면 흔들림 대체)',
      value: settings.vibrationEnabled,
    },
  ];

  return (
    <AnimatePresence>
      {open && (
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
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div
              className="flex items-center justify-between px-5 py-4 border-b"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ color: 'var(--color-primary)' }}
                >
                  tune
                </span>
                <h2
                  className="text-base font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  게임 설정 & 전적
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="p-1.5 rounded-lg cursor-pointer transition-colors hover:opacity-80"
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

            <div className="p-5 overflow-y-auto space-y-5">
              {/* 전적 카드 */}
              <section>
                <div className="flex items-center justify-between mb-2">
                  <h3
                    className="text-xs font-bold"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    내 전적
                  </h3>
                  {totalGames > 0 && (
                    <button
                      type="button"
                      onClick={onResetStats}
                      className="text-[11px] font-semibold cursor-pointer hover:underline"
                      style={{ color: 'var(--color-error)' }}
                    >
                      전적 초기화
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div
                    className="rounded-xl p-3 border text-center"
                    style={{
                      backgroundColor: 'var(--color-bg)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div
                      className="text-[11px]"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      승 / 패 / 무
                    </div>
                    <div className="text-sm font-extrabold mt-0.5">
                      {stats.wins} / {stats.losses} / {stats.draws}
                    </div>
                  </div>
                  <div
                    className="rounded-xl p-3 border text-center"
                    style={{
                      backgroundColor: 'var(--color-bg)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div
                      className="text-[11px]"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      승률
                    </div>
                    <div
                      className="text-sm font-extrabold mt-0.5"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {winRate}%
                    </div>
                  </div>
                  <div
                    className="rounded-xl p-3 border text-center"
                    style={{
                      backgroundColor: 'var(--color-bg)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div
                      className="text-[11px]"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      최고 점수
                    </div>
                    <div
                      className="text-sm font-extrabold mt-0.5"
                      style={{ color: 'var(--color-success)' }}
                    >
                      {stats.highestScore}점
                    </div>
                  </div>
                </div>
              </section>

              {/* AI 난이도 */}
              <section>
                <h3
                  className="text-xs font-bold mb-2"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  AI 난이도
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTY_OPTIONS.map((opt) => {
                    const active = settings.aiDifficulty === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ aiDifficulty: opt.id })
                        }
                        className="p-2.5 rounded-xl border text-center cursor-pointer transition-all"
                        style={{
                          backgroundColor: active
                            ? 'var(--color-primary-light)'
                            : 'var(--color-bg)',
                          borderColor: active
                            ? 'var(--color-primary)'
                            : 'var(--color-border)',
                        }}
                      >
                        <div
                          className="text-xs font-bold"
                          style={{
                            color: active
                              ? 'var(--color-primary)'
                              : 'var(--color-text-primary)',
                          }}
                        >
                          {opt.label}
                        </div>
                        <div
                          className="text-[10px] mt-0.5"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 룰 및 사운드 토글 */}
              <section className="space-y-2">
                <h3
                  className="text-xs font-bold mb-1"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  맞고 규칙 & 피드백
                </h3>
                {toggles.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ [item.key]: !item.value })
                    }
                    className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left cursor-pointer transition-colors"
                    style={{
                      backgroundColor: 'var(--color-bg)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="text-xs font-bold"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {item.label}
                      </div>
                      <div
                        className="text-[11px]"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {item.desc}
                      </div>
                    </div>
                    <div
                      className="w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center"
                      style={{
                        backgroundColor: item.value
                          ? 'var(--color-primary)'
                          : 'var(--color-border)',
                        justifyContent: item.value ? 'flex-end' : 'flex-start',
                      }}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow block" />
                    </div>
                  </button>
                ))}
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
