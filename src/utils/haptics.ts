/**
 * 진동 피드백 유틸리티
 * Android Chrome에서는 navigator.vibrate를 호출하고,
 * 미지원 환경(iOS Safari/PWA 등)에서는 오류 없이 안전하게 무시합니다(시각 흔들림으로 폴백).
 */

export type HapticKind = 'tap' | 'impact' | 'heavy';

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 18,
  impact: [30, 35, 45],
  heavy: [50, 35, 70, 30, 90],
};

export function triggerHaptic(kind: HapticKind, enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    // ignore unsupported environments
  }
}
