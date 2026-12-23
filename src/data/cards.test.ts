import { describe, expect, it } from 'vitest';
import {
  BONUS_HWATU_CARDS,
  HWATU_CARDS,
  HWATU_CARD_MAP,
  STANDARD_HWATU_CARDS,
  createShuffledDeck,
  dealInitialCards,
  detectChongtongMonths,
} from './cards';
import type { HwatuMonth } from '../types/game';

describe('50장(기본 48장 + 보너스피 2장) 화투패 데이터 모델 검증', () => {
  it('기본 48장 + 보너스피 2장 = 총 50장의 고유한 화투패가 정의되어 있어야 한다', () => {
    expect(STANDARD_HWATU_CARDS).toHaveLength(48);
    expect(BONUS_HWATU_CARDS).toHaveLength(2);
    expect(HWATU_CARDS).toHaveLength(50);
    expect(HWATU_CARD_MAP.size).toBe(50);
  });

  it('1월부터 12월까지 각 월마다 정확히 4장씩 존재해야 한다', () => {
    for (let m = 1; m <= 12; m++) {
      const monthCards = STANDARD_HWATU_CARDS.filter(
        (c) => c.month === (m as HwatuMonth)
      );
      expect(monthCards).toHaveLength(4);
      expect(monthCards.map((c) => c.indexInMonth)).toEqual([1, 2, 3, 4]);
    }
  });

  it('분류별 장수가 맞고 표준(광 5, 열끗 9, 띠 10, 피 24, 보너스피 2)과 일치해야 한다', () => {
    expect(HWATU_CARDS.filter((c) => c.category === 'gwang')).toHaveLength(5);
    expect(HWATU_CARDS.filter((c) => c.category === 'yeol')).toHaveLength(9);
    expect(HWATU_CARDS.filter((c) => c.category === 'tti')).toHaveLength(10);
    expect(HWATU_CARDS.filter((c) => c.category === 'pi')).toHaveLength(24);
    expect(HWATU_CARDS.filter((c) => c.category === 'bonus')).toHaveLength(2);
  });

  it('보너스피 2장(쌍피=2, 삼피=3)과 특수 속성(비광, 고도리, 국진, 띠, 쌍피)이 정확해야 한다', () => {
    expect(BONUS_HWATU_CARDS.map((c) => c.piValue)).toEqual([2, 3]);
    expect(BONUS_HWATU_CARDS.every((c) => c.isBonus && c.month === 0)).toBe(true);

    expect(
      HWATU_CARDS.filter((c) => c.category === 'gwang').map((c) => c.month)
    ).toEqual([1, 3, 8, 11, 12]);

    expect(HWATU_CARDS.filter((c) => c.isBiGwang).map((c) => c.id)).toEqual([
      '12-1',
    ]);
    expect(HWATU_CARDS.filter((c) => c.isGodori).map((c) => c.month)).toEqual([
      2, 4, 8,
    ]);
    expect(HWATU_CARDS.filter((c) => c.isGukjin).map((c) => c.id)).toEqual([
      '9-1',
    ]);
    expect(
      HWATU_CARDS.filter((c) => c.ribbonType === 'hongdan').map((c) => c.month)
    ).toEqual([1, 2, 3]);
    expect(
      HWATU_CARDS.filter((c) => c.ribbonType === 'cheongdan').map((c) => c.month)
    ).toEqual([6, 9, 10]);
    expect(
      HWATU_CARDS.filter((c) => c.ribbonType === 'chodan').map((c) => c.month)
    ).toEqual([4, 5, 7]);
  });

  it('50장 분배 시 바닥에는 보너스피가 남지 않고 전체 50장이 중복 없이 보존되어야 한다', () => {
    const deck50 = createShuffledDeck({ useBonusCards: true });
    expect(deck50).toHaveLength(50);

    const deal = dealInitialCards({ useBonusCards: true });
    expect(deal.floor).toHaveLength(8);
    expect(deal.floor.every((c) => !c.isBonus)).toBe(true);
    expect(deal.playerHand).toHaveLength(10);
    expect(deal.aiHand).toHaveLength(10);

    const allCards = [
      ...deal.floor,
      ...deal.playerHand,
      ...deal.aiHand,
      ...deal.deck,
      ...deal.initialBonusPi,
    ];
    expect(allCards).toHaveLength(50);
    expect(new Set(allCards.map((c) => c.id)).size).toBe(50);
  });

  it('보너스피 비활성(48장) 옵션도 정상 분배되어야 한다', () => {
    const deal48 = dealInitialCards({ useBonusCards: false });
    expect(deal48.floor).toHaveLength(8);
    expect(deal48.playerHand).toHaveLength(10);
    expect(deal48.aiHand).toHaveLength(10);
    expect(deal48.deck).toHaveLength(20);
    expect(deal48.initialBonusPi).toHaveLength(0);
  });

  it('같은 월 4장을 보유하면 총통을 정확히 감지해야 한다', () => {
    const month1Cards = STANDARD_HWATU_CARDS.filter((c) => c.month === 1);
    const month5Cards = STANDARD_HWATU_CARDS.filter((c) => c.month === 5).slice(0, 3);
    expect(detectChongtongMonths([...month1Cards, ...month5Cards])).toEqual([1]);
    expect(detectChongtongMonths([...month5Cards, ...BONUS_HWATU_CARDS])).toEqual([]);
  });
});
