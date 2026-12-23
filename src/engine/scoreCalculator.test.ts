import { describe, expect, it } from 'vitest';
import { HWATU_CARD_MAP } from '../data/cards';
import type { CapturedCards, HwatuCard } from '../types/game';
import { calculateFinalSettlement, calculateScore } from './scoreCalculator';

function pick(...ids: string[]): HwatuCard[] {
  return ids.map((id) => {
    const card = HWATU_CARD_MAP.get(id);
    if (!card) throw new Error(`Unknown card id: ${id}`);
    return card;
  });
}

function makeCaptured(partial: Partial<CapturedCards>): CapturedCards {
  return {
    gwang: partial.gwang ?? [],
    yeol: partial.yeol ?? [],
    tti: partial.tti ?? [],
    pi: partial.pi ?? [],
  };
}

describe('scoreCalculator - 광/열끗/띠/피 및 국진 점수 계산', () => {
  it('비광 포함 3광은 2점, 비광 미포함 3광은 3점, 4광은 4점, 5광은 15점이어야 한다', () => {
    const bi3 = calculateScore(makeCaptured({ gwang: pick('1-1', '3-1', '12-1') }));
    expect(bi3.gwangScore).toBe(2);
    expect(bi3.hasBiGwang).toBe(true);

    const normal3 = calculateScore(makeCaptured({ gwang: pick('1-1', '3-1', '8-1') }));
    expect(normal3.gwangScore).toBe(3);

    const gwang4 = calculateScore(
      makeCaptured({ gwang: pick('1-1', '3-1', '8-1', '12-1') })
    );
    expect(gwang4.gwangScore).toBe(4);

    const gwang5 = calculateScore(
      makeCaptured({ gwang: pick('1-1', '3-1', '8-1', '11-1', '12-1') })
    );
    expect(gwang5.gwangScore).toBe(15);
  });

  it('고도리(5점), 홍단/청단/초단(각 3점), 12월 비띠(단 미포함/장수 포함)를 정확히 계산해야 한다', () => {
    const captured = makeCaptured({
      yeol: pick('2-1', '4-1', '8-2', '5-1', '6-1'), // 고도리(5) + 5열끗(1) = 6
      tti: pick('1-2', '2-2', '3-2', '6-2', '12-3'), // 홍단(3) + 5띠(1) = 4
    });

    const result = calculateScore(captured);
    expect(result.hasGodori).toBe(true);
    expect(result.yeolScore).toBe(6);
    expect(result.hasHongdan).toBe(true);
    expect(result.hasCheongdan).toBe(false);
    expect(result.ttiScore).toBe(4);
    expect(result.totalScore).toBe(10);
  });

  it('9월 국진은 수동/자동 모드에 따라 열끗 또는 쌍피(2피)로 정확히 전환되어야 한다', () => {
    // 열끗 4장 + 국진(1) + 피 9장:
    // - 국진을 쌍피로 쓰면: 열끗 4(0점) + 피 11(2점) = 2점
    // - 국진을 열끗으로 쓰면: 열끗 5(1점) + 피 9(0점) = 1점
    const captured = makeCaptured({
      yeol: pick('2-1', '5-1', '6-1', '7-1', '9-1'),
      pi: pick('1-3', '1-4', '2-3', '2-4', '3-3', '3-4', '4-3', '11-2'), // 7 + 2 = 9피
    });

    const asYeol = calculateScore(captured, { gukjinAsPi: false });
    expect(asYeol.yeolCount).toBe(5);
    expect(asYeol.piCount).toBe(9);
    expect(asYeol.totalScore).toBe(1);

    const asPi = calculateScore(captured, { gukjinAsPi: true });
    expect(asPi.yeolCount).toBe(4);
    expect(asPi.piCount).toBe(11);
    expect(asPi.totalScore).toBe(2);

    const auto = calculateScore(captured, { autoOptimizeGukjin: true });
    expect(auto.gukjinUsedAsPi).toBe(true);
    expect(auto.totalScore).toBe(2);
  });

  it('보너스 쌍피(2)와 삼피(3)가 피 점수에 정확히 합산되어야 한다', () => {
    const captured = makeCaptured({
      pi: pick('1-3', '1-4', '2-3', '2-4', '3-3', 'bonus-1', 'bonus-2'), // 5 + 2 + 3 = 10피
    });
    const score = calculateScore(captured);
    expect(score.piCount).toBe(10);
    expect(score.piScore).toBe(1);
  });
});

describe('calculateFinalSettlement - 고 보너스 및 박 배수 정산', () => {
  it('피박·광박·고박·3고 배수·흔들기 배수가 복합 적용되어야 한다', () => {
    const winnerCaptured = makeCaptured({
      gwang: pick('1-1', '3-1', '8-1'), // 3광 (3점)
      pi: pick('1-3', '1-4', '2-3', '2-4', '3-3', '3-4', '11-2', '12-4', 'bonus-2'), // 6 + 2 + 2 + 3 = 13피 (4점)
    }); // 기본 7점

    const loserCaptured = makeCaptured({
      gwang: [], // 광박 (×2)
      pi: pick('4-3', '4-4', '5-3'), // 3피 <= 7피 → 피박 (×2)
    });

    const settlement = calculateFinalSettlement({
      winnerCaptured,
      loserCaptured,
      winnerGoCount: 3, // +3점, 3고 배수 ×2
      loserGoCount: 1,  // 고박 ×2
      winnerShakeCount: 1, // 흔들기/폭탄 ×2
      nagariMultiplier: 2, // 이전 판 나가리 ×2
      pointValue: 1000,
    });

    // (7 + 3) = 10점, 배수 = 3고(2) * 피박(2) * 광박(2) * 고박(2) * 흔들기(2) * 나가리(2) = 64배
    expect(settlement.baseScore).toBe(7);
    expect(settlement.scoreAfterGoBonus).toBe(10);
    expect(settlement.totalMultiplier).toBe(64);
    expect(settlement.finalScore).toBe(640);
    expect(settlement.payout).toBe(640000);
  });
});
