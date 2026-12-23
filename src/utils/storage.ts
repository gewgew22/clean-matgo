import { DEFAULT_RULE_SETTINGS, type RuleSettings } from '../types/game';

export interface PlayerStats {
  wins: number;
  losses: number;
  draws: number;
  highestScore: number;
}

const KEYS = {
  money: 'clean-matgo-money',
  settings: 'clean-matgo-settings',
  stats: 'clean-matgo-stats',
} as const;

export const DEFAULT_STATS: PlayerStats = {
  wins: 0,
  losses: 0,
  draws: 0,
  highestScore: 0,
};

export function loadMoney(fallback = DEFAULT_RULE_SETTINGS.initialMoney): number {
  try {
    const raw = window.localStorage.getItem(KEYS.money);
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveMoney(money: number): void {
  try {
    window.localStorage.setItem(KEYS.money, String(Math.max(0, Math.floor(money))));
  } catch {
    // ignore
  }
}

export function loadSettings(): RuleSettings {
  try {
    const raw = window.localStorage.getItem(KEYS.settings);
    if (!raw) return { ...DEFAULT_RULE_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<RuleSettings>;
    return { ...DEFAULT_RULE_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_RULE_SETTINGS };
  }
}

export function saveSettings(settings: RuleSettings): void {
  try {
    window.localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadStats(): PlayerStats {
  try {
    const raw = window.localStorage.getItem(KEYS.stats);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return { ...DEFAULT_STATS, ...parsed };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    window.localStorage.setItem(KEYS.stats, JSON.stringify(stats));
  } catch {
    // ignore
  }
}
