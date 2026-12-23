import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { HwatuCard, RuleSettings } from './types/game';
import {
  createInitialGameState,
  decideGoStop,
  decideGukjin,
  executeAiTurn,
  playBombToken,
  playHandCard,
  selectFloorCard,
  type MatgoGameState,
  type PlayerId,
  type SpecialEvent,
  type SpecialEventType,
} from './engine/matgoEngine';
import { calculateScore } from './engine/scoreCalculator';
import { soundEngine, type SoundEffectType } from './audio/soundEngine';
import { triggerHaptic } from './utils/haptics';
import {
  DEFAULT_STATS,
  loadMoney,
  loadSettings,
  loadStats,
  saveMoney,
  saveSettings,
  saveStats,
  type PlayerStats,
} from './utils/storage';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useTheme } from './hooks/useTheme';
import { registerZoomPrevention } from './utils/preventZoom';
import {
  CapturedCardsModal,
  type CapturedFilterKey,
} from './components/CapturedCardsModal';
import { CardDetailModal } from './components/CardDetailModal';
import { CardEncyclopedia } from './components/CardEncyclopedia';
import type { ActiveCalligraphyEffect } from './components/EffectOverlay';
import {
  FloorChoiceModal,
  GameResultModal,
  GoStopModal,
  GukjinModal,
} from './components/GameModals';
import { GameTableView } from './components/GameTableView';
import { SettingsModal } from './components/SettingsModal';
import { ToastContainer, type ToastMessage } from './components/Toast';

type ViewTab = 'table' | 'encyclopedia';

const EVENT_CALLIGRAPHY_TITLE: Record<SpecialEventType, string> = {
  JJOK: '쪽!',
  PPEOK: '뻑!',
  PPEOK_EAT: '뻑 먹기!',
  TTADAK: '따닥!',
  PANSSEURI: '판쓸이!',
  BOMB: '폭탄!',
  SHAKE: '흔들기!',
  BONUS_PI: '보너스!',
  THREE_PPEOK: '3뻑!',
  CHONGTONG: '총통!',
  NAGARI: '나가리',
  GO: '고!',
  STOP: '스톱!',
};

const EVENT_SOUND_MAP: Record<SpecialEventType, SoundEffectType> = {
  JJOK: 'jjok',
  PPEOK: 'ppeok',
  PPEOK_EAT: 'ttadak',
  TTADAK: 'ttadak',
  PANSSEURI: 'pansseuri',
  BOMB: 'bomb',
  SHAKE: 'shake',
  BONUS_PI: 'bonus',
  THREE_PPEOK: 'bomb',
  CHONGTONG: 'win',
  NAGARI: 'ppeok',
  GO: 'go',
  STOP: 'stop',
};

const HEAVY_EVENTS = new Set<SpecialEventType>([
  'BOMB',
  'PPEOK',
  'TTADAK',
  'THREE_PPEOK',
  'PANSSEURI',
  'JJOK',
  'GO',
  'STOP',
]);

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { canInstall, promptInstall } = usePwaInstall();

  const [activeTab, setActiveTab] = useState<ViewTab>('table');
  const [settings, setSettings] = useState<RuleSettings>(() => loadSettings());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [game, setGame] = useState<MatgoGameState>(() =>
    createInitialGameState({
      settings: loadSettings(),
      playerMoney: loadMoney(),
    })
  );
  const [isDealing, setIsDealing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [capturedViewer, setCapturedViewer] = useState<{
    owner: PlayerId;
    category: CapturedFilterKey;
  } | null>(null);
  const [activeCard, setActiveCard] = useState<HwatuCard | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [shakeKey, setShakeKey] = useState(0);
  const [activeEffect, setActiveEffect] =
    useState<ActiveCalligraphyEffect | null>(null);

  const effectTimerRef = useRef<number | null>(null);
  const recordedResultTurnRef = useRef<number>(-1);

  useEffect(() => {
    return registerZoomPrevention();
  }, []);

  // 사운드 설정 동기화 및 설정 영구 저장
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    saveSettings(settings);
  }, [settings]);

  // 보유 머니 저장
  useEffect(() => {
    saveMoney(game.players.player.money);
  }, [game.players.player.money]);

  // 전적 저장
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const triggerSpecialFeedback = useCallback(
    (events: SpecialEvent[]) => {
      if (events.length === 0) return;
      const top = events[events.length - 1];
      soundEngine.play(EVENT_SOUND_MAP[top.type]);

      if (HEAVY_EVENTS.has(top.type)) {
        triggerHaptic('heavy', settings.vibrationEnabled);
        setShakeKey((k) => k + 1);
      } else {
        triggerHaptic('impact', settings.vibrationEnabled);
      }

      if (effectTimerRef.current) {
        window.clearTimeout(effectTimerRef.current);
      }
      setActiveEffect({
        id: Date.now() + Math.random(),
        type: top.type,
        title: EVENT_CALLIGRAPHY_TITLE[top.type],
        subtitle: top.label,
      });
      effectTimerRef.current = window.setTimeout(() => {
        setActiveEffect(null);
      }, 1100);
    },
    [settings.vibrationEnabled]
  );

  // 게임 종료 시 전적 업데이트 및 승/패 효과음
  useEffect(() => {
    if (game.phase !== 'RESULT' || !game.result) return;
    if (recordedResultTurnRef.current === game.turnNumber) return;
    recordedResultTurnRef.current = game.turnNumber;

    const result = game.result;
    if (result.winner === 'player') {
      soundEngine.play('win');
      const finalScore =
        result.settlement?.finalScore ?? result.fixedScore ?? 0;
      setStats((prev) => ({
        ...prev,
        wins: prev.wins + 1,
        highestScore: Math.max(prev.highestScore, finalScore),
      }));
    } else if (result.winner === 'ai') {
      soundEngine.play('lose');
      setStats((prev) => ({
        ...prev,
        losses: prev.losses + 1,
      }));
    } else {
      setStats((prev) => ({
        ...prev,
        draws: prev.draws + 1,
      }));
    }
  }, [game.phase, game.result, game.turnNumber]);

  // AI 턴 자동 진행
  useEffect(() => {
    if (game.phase !== 'AI_TURN' || game.turn !== 'ai') return;
    const timer = window.setTimeout(() => {
      setGame((prev) => {
        const next = executeAiTurn(prev, settings.aiDifficulty);
        soundEngine.play('slap');
        if (next.lastEvents.length > 0) {
          triggerSpecialFeedback(next.lastEvents);
        }
        return next;
      });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [
    game.phase,
    game.turn,
    game.turnNumber,
    settings.aiDifficulty,
    triggerSpecialFeedback,
  ]);

  const pushToast = useCallback(
    (text: string, type: ToastMessage['type'] = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, text, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 2400);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleUpdateSettings = useCallback(
    (patch: Partial<RuleSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        setGame((g) => ({ ...g, settings: next }));
        return next;
      });
    },
    []
  );

  const startNewGame = useCallback(
    (carryNagari = false) => {
      if (isDealing) return;
      setIsDealing(true);
      soundEngine.play('flip');
      window.setTimeout(() => {
        recordedResultTurnRef.current = -1;
        setGame((prev) => {
          const nextNagari =
            carryNagari &&
            prev.result?.reason === 'NAGARI' &&
            settings.nagariDouble
              ? prev.nagariMultiplier * 2
              : 1;
          const nextFirstTurn =
            prev.result?.winner === 'ai' ? 'ai' : 'player';
          const nextAiMoney =
            prev.players.ai.money <= 0
              ? settings.initialMoney
              : prev.players.ai.money;

          return createInitialGameState({
            settings,
            playerMoney: prev.players.player.money,
            aiMoney: nextAiMoney,
            nagariMultiplier: nextNagari,
            firstTurn: nextFirstTurn,
          });
        });
        setIsDealing(false);
        pushToast('새 판을 시작했습니다!', 'success');
      }, 200);
    },
    [isDealing, pushToast, settings]
  );

  const handlePlayCard = useCallback(
    (cardId: string, options?: { bomb?: boolean; shake?: boolean }) => {
      soundEngine.play('slap');
      triggerHaptic('tap', settings.vibrationEnabled);
      setGame((prev) => {
        const next = playHandCard(prev, 'player', cardId, options);
        if (next.lastEvents.length > 0) {
          triggerSpecialFeedback(next.lastEvents);
        }
        return next;
      });
    },
    [settings.vibrationEnabled, triggerSpecialFeedback]
  );

  const handleUseBombToken = useCallback(() => {
    soundEngine.play('flip');
    triggerHaptic('tap', settings.vibrationEnabled);
    setGame((prev) => {
      const next = playBombToken(prev, 'player');
      if (next.lastEvents.length > 0) {
        triggerSpecialFeedback(next.lastEvents);
      }
      return next;
    });
  }, [settings.vibrationEnabled, triggerSpecialFeedback]);

  const handleSelectFloorCard = useCallback(
    (cardId: string) => {
      soundEngine.play('slap');
      setGame((prev) => {
        const next = selectFloorCard(prev, cardId);
        if (next.lastEvents.length > 0) {
          triggerSpecialFeedback(next.lastEvents);
        }
        return next;
      });
    },
    [triggerSpecialFeedback]
  );

  const handleDecideGukjin = useCallback((asPi: boolean) => {
    soundEngine.play('flip');
    setGame((prev) => decideGukjin(prev, asPi));
  }, []);

  const handleDecideGoStop = useCallback(
    (decision: 'go' | 'stop') => {
      setGame((prev) => {
        const next = decideGoStop(prev, decision);
        triggerSpecialFeedback(next.lastEvents);
        return next;
      });
    },
    [triggerSpecialFeedback]
  );

  const handleRefillMoney = useCallback(() => {
    soundEngine.play('bonus');
    setGame((prev) => ({
      ...prev,
      players: {
        ...prev.players,
        player: {
          ...prev.players.player,
          money: prev.players.player.money + 100000,
        },
      },
    }));
    pushToast('100,000원이 광고 없이 즉시 리필되었습니다!', 'success');
  }, [pushToast]);

  const handleToggleSound = useCallback(() => {
    handleUpdateSettings({ soundEnabled: !settings.soundEnabled });
    pushToast(
      settings.soundEnabled ? '효과음을 껐습니다.' : '효과음을 켰습니다.',
      'info'
    );
  }, [handleUpdateSettings, pushToast, settings.soundEnabled]);

  const handleToggleTheme = useCallback(() => {
    toggleTheme();
    pushToast(
      theme === 'light'
        ? '다크 모드로 전환했습니다.'
        : '라이트 모드로 전환했습니다.',
      'info'
    );
  }, [theme, toggleTheme, pushToast]);

  const playerScore = useMemo(
    () =>
      calculateScore(game.players.player.captured, {
        gukjinAsPi: game.players.player.gukjinAsPi,
        autoOptimizeGukjin: game.settings.autoGukjinToPi,
      }),
    [
      game.players.player.captured,
      game.players.player.gukjinAsPi,
      game.settings.autoGukjinToPi,
    ]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* 상단 고정 헤더 (50% 투명도 + backdrop-filter 블러) */}
      <header
        className="sticky top-0 z-30 glass-header border-b transition-colors"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <span className="material-symbols-outlined text-[20px]">style</span>
            </div>
            <div className="min-w-0">
              <h1
                className="text-base sm:text-lg font-bold tracking-tight truncate"
                style={{ color: 'var(--color-text-primary)' }}
              >
                클린 맞고
              </h1>
              <p
                className="text-[11px] truncate hidden sm:block"
                style={{ color: 'var(--color-text-muted)' }}
              >
                광고 없는 개인용 모바일 맞고
              </p>
            </div>
          </div>

          <nav
            aria-label="화면 전환"
            className="flex items-center p-1 rounded-xl border"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderColor: 'var(--color-border)',
            }}
          >
            <button
              id="tab-table"
              type="button"
              onClick={() => setActiveTab('table')}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor:
                  activeTab === 'table' ? 'var(--color-surface)' : 'transparent',
                color:
                  activeTab === 'table'
                    ? 'var(--color-primary)'
                    : 'var(--color-text-secondary)',
              }}
            >
              <span className="material-symbols-outlined text-[16px]">
                playing_cards
              </span>
              <span>대전</span>
            </button>
            <button
              id="tab-encyclopedia"
              type="button"
              onClick={() => setActiveTab('encyclopedia')}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor:
                  activeTab === 'encyclopedia'
                    ? 'var(--color-surface)'
                    : 'transparent',
                color:
                  activeTab === 'encyclopedia'
                    ? 'var(--color-primary)'
                    : 'var(--color-text-secondary)',
              }}
            >
              <span className="material-symbols-outlined text-[16px]">
                grid_view
              </span>
              <span>도감</span>
            </button>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            {canInstall && (
              <button
                id="btn-pwa-install"
                type="button"
                onClick={async () => {
                  const accepted = await promptInstall();
                  if (accepted) {
                    pushToast('클린 맞고 앱이 설치되었습니다!', 'success');
                  }
                }}
                aria-label="앱 설치"
                className="inline-flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-bold text-white cursor-pointer transition-all hover:opacity-90 active:scale-[0.97] shadow-sm"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                <span className="material-symbols-outlined text-[18px]">
                  install_mobile
                </span>
                <span className="hidden sm:inline">앱 설치</span>
              </button>
            )}

            <button
              id="btn-sound-toggle"
              type="button"
              onClick={handleToggleSound}
              aria-label={settings.soundEnabled ? '음소거' : '효과음 켜기'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: settings.soundEnabled
                  ? 'var(--color-primary)'
                  : 'var(--color-text-muted)',
              }}
            >
              <span className="material-symbols-outlined text-[20px]">
                {settings.soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            <button
              id="btn-settings"
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="설정 및 전적"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <span className="material-symbols-outlined text-[20px]">tune</span>
            </button>

            <button
              id="btn-theme-toggle"
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <span className="material-symbols-outlined text-[20px]">
                {theme === 'light' ? 'dark_mode' : 'light_mode'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4">
        {activeTab === 'table' ? (
          <GameTableView
            game={game}
            isDealing={isDealing}
            shakeKey={shakeKey}
            activeEffect={activeEffect}
            onPlayCard={handlePlayCard}
            onUseBombToken={handleUseBombToken}
            onNewGame={() => startNewGame(false)}
            onRefillMoney={handleRefillMoney}
            onInspectCard={setActiveCard}
            onOpenCapturedViewer={(owner, category = 'all') =>
              setCapturedViewer({ owner, category })
            }
          />
        ) : (
          <CardEncyclopedia
            onSelectCard={setActiveCard}
            onResetNotice={() => pushToast('필터를 초기화했습니다.', 'info')}
          />
        )}
      </main>

      {/* 커스텀 게임 & 설정 모달 (backdrop-filter 딤드 블러) */}
      <FloorChoiceModal
        choice={game.phase === 'SELECT_FLOOR_CARD' ? game.pendingChoice : null}
        onSelect={handleSelectFloorCard}
      />
      <GukjinModal
        open={game.phase === 'GUKJIN_DECISION'}
        onDecide={handleDecideGukjin}
      />
      <GoStopModal
        open={game.phase === 'GO_STOP_DECISION'}
        score={playerScore}
        goCount={game.players.player.goCount}
        onDecide={handleDecideGoStop}
      />
      <GameResultModal
        result={game.phase === 'RESULT' ? game.result : null}
        playerMoney={game.players.player.money}
        onNextGame={() => startNewGame(true)}
        onRefillMoney={handleRefillMoney}
      />
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        stats={stats}
        onUpdateSettings={handleUpdateSettings}
        onResetStats={() => {
          setStats({ ...DEFAULT_STATS });
          pushToast('전적을 초기화했습니다.', 'info');
        }}
        onClose={() => setSettingsOpen(false)}
      />
      <CapturedCardsModal
        open={capturedViewer !== null}
        game={game}
        initialOwner={capturedViewer?.owner ?? 'player'}
        initialCategory={capturedViewer?.category ?? 'all'}
        onClose={() => setCapturedViewer(null)}
        onInspectCard={setActiveCard}
      />
      <CardDetailModal card={activeCard} onClose={() => setActiveCard(null)} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
