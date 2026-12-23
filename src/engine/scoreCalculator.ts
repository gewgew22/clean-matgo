import type { CapturedCards, HwatuCard } from '../types/game';

export interface ScoreBreakdown {
  gwangCount: number;
  hasBiGwang: boolean;
  gwangScore: number;
  yeolCount: number;
  hasGodori: boolean;
  yeolScore: number;
  ttiCount: number;
  hasHongdan: boolean;
  hasCheongdan: boolean;
  hasChodan: boolean;
  ttiScore: number;
  piCount: number;
  piScore: number;
  gukjinUsedAsPi: boolean;
  totalScore: number;
}

export interface SettlementInput {
  winnerCaptured: CapturedCards;
  loserCaptured: CapturedCards;
  winnerGoCount: number;
  loserGoCount: number;
  winnerShakeCount: number;
  winnerGukjinAsPi?: boolean;
  loserGukjinAsPi?: boolean;
  autoOptimizeGukjin?: boolean;
  nagariMultiplier?: number;
  pointValue?: number;
}

export interface SettlementMultiplier {
  key: string;
  label: string;
  factor: number;
}

export interface FinalSettlement {
  winnerScore: ScoreBreakdown;
  loserScore: ScoreBreakdown;
  baseScore: number;
  goBonusPoints: number;
  scoreAfterGoBonus: number;
  multipliers: SettlementMultiplier[];
  totalMultiplier: number;
  finalScore: number;
  payout: number;
}

function calculateScoreWithGukjinMode(
  captured: CapturedCards,
  gukjinAsPi: boolean
): ScoreBreakdown {
  // 1. 광 계산 (5광=15, 4광=4, 일반3광=3, 비3광=2)
  const gwangCount = captured.gwang.length;
  const hasBiGwang = captured.gwang.some((c) => c.isBiGwang);
  let gwangScore = 0;
  if (gwangCount === 5) {
    gwangScore = 15;
  } else if (gwangCount === 4) {
    gwangScore = 4;
  } else if (gwangCount === 3) {
    gwangScore = hasBiGwang ? 2 : 3;
  }

  // 2. 9월 국진 분리 처리
  const gukjinInYeol = captured.yeol.find((c) => c.isGukjin);
  const gukjinInPi = captured.pi.find((c) => c.isGukjin);
  const hasGukjin = Boolean(gukjinInYeol || gukjinInPi);
  const gukjinUsedAsPi = hasGukjin && gukjinAsPi;

  const effectiveYeol: HwatuCard[] = captured.yeol.filter(
    (c) => !(c.isGukjin && gukjinUsedAsPi)
  );
  if (gukjinInPi && !gukjinUsedAsPi) {
    effectiveYeol.push(gukjinInPi);
  }

  const effectivePi: HwatuCard[] = captured.pi.filter(
    (c) => !(c.isGukjin && !gukjinUsedAsPi)
  );
  if (gukjinInYeol && gukjinUsedAsPi) {
    effectivePi.push(gukjinInYeol);
  }

  // 3. 열끗 계산 (고도리 5점 + 5장 이상부터 장수-4점)
  const yeolCount = effectiveYeol.length;
  const godoriCount = effectiveYeol.filter((c) => c.isGodori).length;
  const hasGodori = godoriCount === 3;
  const yeolScore = (hasGodori ? 5 : 0) + (yeolCount >= 5 ? yeolCount - 4 : 0);

  // 4. 띠 계산 (홍단/청단/초단 각 3점 + 5장 이상부터 장수-4점)
  const ttiCount = captured.tti.length;
  const hasHongdan =
    captured.tti.filter((c) => c.ribbonType === 'hongdan').length === 3;
  const hasCheongdan =
    captured.tti.filter((c) => c.ribbonType === 'cheongdan').length === 3;
  const hasChodan =
    captured.tti.filter((c) => c.ribbonType === 'chodan').length === 3;
  const ttiScore =
    (hasHongdan ? 3 : 0) +
    (hasCheongdan ? 3 : 0) +
    (hasChodan ? 3 : 0) +
    (ttiCount >= 5 ? ttiCount - 4 : 0);

  // 5. 피 계산 (일반 1, 쌍피/국진 2, 보너스 삼피 3 / 10장 이상부터 합계-9점)
  const piCount = effectivePi.reduce((sum, c) => sum + c.piValue, 0);
  const piScore = piCount >= 10 ? piCount - 9 : 0;

  const totalScore = gwangScore + yeolScore + ttiScore + piScore;

  return {
    gwangCount,
    hasBiGwang,
    gwangScore,
    yeolCount,
    hasGodori,
    yeolScore,
    ttiCount,
    hasHongdan,
    hasCheongdan,
    hasChodan,
    ttiScore,
    piCount,
    piScore,
    gukjinUsedAsPi,
    totalScore,
  };
}

/**
 * 획득한 패의 실시간 점수를 계산합니다.
 * autoOptimizeGukjin이 true면 국진을 열끗/쌍피 중 더 유리한 쪽으로 자동 판정합니다.
 */
export function calculateScore(
  captured: CapturedCards,
  options: { gukjinAsPi?: boolean; autoOptimizeGukjin?: boolean } = {}
): ScoreBreakdown {
  const { gukjinAsPi = true, autoOptimizeGukjin = false } = options;
  const hasGukjin =
    captured.yeol.some((c) => c.isGukjin) ||
    captured.pi.some((c) => c.isGukjin);

  if (!hasGukjin || !autoOptimizeGukjin) {
    return calculateScoreWithGukjinMode(captured, gukjinAsPi);
  }

  const asPi = calculateScoreWithGukjinMode(captured, true);
  const asYeol = calculateScoreWithGukjinMode(captured, false);
  return asYeol.totalScore > asPi.totalScore ? asYeol : asPi;
}

/**
 * 스톱/승리 시 최종 점수(기본점수 + 고 보너스 × 박/배수) 및 정산 금액을 산출합니다.
 */
export function calculateFinalSettlement(
  input: SettlementInput
): FinalSettlement {
  const {
    winnerCaptured,
    loserCaptured,
    winnerGoCount,
    loserGoCount,
    winnerShakeCount,
    winnerGukjinAsPi = true,
    loserGukjinAsPi = true,
    autoOptimizeGukjin = false,
    nagariMultiplier = 1,
    pointValue = 1000,
  } = input;

  const winnerScore = calculateScore(winnerCaptured, {
    gukjinAsPi: winnerGukjinAsPi,
    autoOptimizeGukjin,
  });
  const loserScore = calculateScore(loserCaptured, {
    gukjinAsPi: loserGukjinAsPi,
    autoOptimizeGukjin,
  });

  const baseScore = winnerScore.totalScore;
  const goBonusPoints = winnerGoCount; // 1고 +1, 2고 +2, 3고 +3 ...
  const scoreAfterGoBonus = baseScore + goBonusPoints;

  const multipliers: SettlementMultiplier[] = [];

  // 3고 이상: 3고 ×2, 4고 ×4, 5고 ×8 ...
  if (winnerGoCount >= 3) {
    const goFactor = 2 ** (winnerGoCount - 2);
    multipliers.push({
      key: 'go-mult',
      label: `${winnerGoCount}고 배수`,
      factor: goFactor,
    });
  }

  // 피박: 승자가 피 점수(10피 이상)를 냈고, 패자의 피가 7장 이하일 때
  if (winnerScore.piScore > 0 && loserScore.piCount <= 7) {
    multipliers.push({ key: 'pibak', label: '피박', factor: 2 });
  }

  // 광박: 승자가 광 점수(3광 이상)를 냈고, 패자가 광 0장일 때
  if (winnerScore.gwangScore > 0 && loserScore.gwangCount === 0) {
    multipliers.push({ key: 'gwangbak', label: '광박', factor: 2 });
  }

  // 멍텅구리(멍따): 승자가 열끗 7장 이상 획득 시
  if (winnerScore.yeolCount >= 7) {
    multipliers.push({ key: 'meongtta', label: '멍텅구리', factor: 2 });
  }

  // 고박: 패자가 1고 이상 외친 상태에서 역전패했을 때
  if (loserGoCount >= 1) {
    multipliers.push({ key: 'gobak', label: '고박', factor: 2 });
  }

  // 흔들기 / 폭탄 배수
  if (winnerShakeCount > 0) {
    multipliers.push({
      key: 'shake',
      label: winnerShakeCount === 1 ? '흔들기/폭탄' : `흔들기/폭탄 ×${winnerShakeCount}`,
      factor: 2 ** winnerShakeCount,
    });
  }

  // 이전 판 나가리 누적 배수
  if (nagariMultiplier > 1) {
    multipliers.push({
      key: 'nagari',
      label: '나가리 배수',
      factor: nagariMultiplier,
    });
  }

  const totalMultiplier = multipliers.reduce((acc, m) => acc * m.factor, 1);
  const finalScore = scoreAfterGoBonus * totalMultiplier;
  const payout = finalScore * pointValue;

  return {
    winnerScore,
    loserScore,
    baseScore,
    goBonusPoints,
    scoreAfterGoBonus,
    multipliers,
    totalMultiplier,
    finalScore,
    payout,
  };
}
