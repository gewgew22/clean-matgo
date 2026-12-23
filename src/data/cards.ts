import type { CardCategory, HwatuCard, HwatuMonth } from '../types/game';

/** 월별 메타 정보 (0월은 보너스피) */
export const MONTH_META: Record<
  HwatuMonth,
  { name: string; plant: string; symbolColor: string }
> = {
  0: { name: '보너스피', plant: '황금 보너스', symbolColor: '#D97706' },
  1: { name: '1월 송학', plant: '소나무와 학', symbolColor: '#DC2626' },
  2: { name: '2월 매조', plant: '매화와 꾀꼬리', symbolColor: '#E11D48' },
  3: { name: '3월 벚꽃', plant: '벚꽃과 만막', symbolColor: '#EC4899' },
  4: { name: '4월 흑싸리', plant: '등나무와 두견새', symbolColor: '#1E293B' },
  5: { name: '5월 난초', plant: '창포와 다리', symbolColor: '#7C3AED' },
  6: { name: '6월 목단', plant: '모란과 나비', symbolColor: '#DB2777' },
  7: { name: '7월 홍싸리', plant: '싸리와 멧돼지', symbolColor: '#B91C1C' },
  8: { name: '8월 공산', plant: '억새산과 보름달', symbolColor: '#D97706' },
  9: { name: '9월 국진', plant: '국화와 술잔', symbolColor: '#CA8A04' },
  10: { name: '10월 단풍', plant: '단풍과 사슴', symbolColor: '#EA580C' },
  11: { name: '11월 오동', plant: '오동나무와 봉황', symbolColor: '#4338CA' },
  12: { name: '12월 비', plant: '버드나무와 비', symbolColor: '#0284C7' },
};

/** 분류별 한글 라벨 */
export const CATEGORY_LABELS: Record<CardCategory, string> = {
  gwang: '광',
  yeol: '열끗',
  tti: '띠',
  pi: '피',
  bonus: '보너스피',
};

/**
 * 대한민국 표준 맞고 48장 기본 화투패 마스터 데이터
 * - 광: 5장 (1·3·8·11·12월, 12월은 비광)
 * - 열끗: 9장 (2·4·5·6·7·8·9·10·12월, 고도리 3장, 9월 국진 1장)
 * - 띠: 10장 (홍단 1·2·3, 초단 4·5·7, 청단 6·9·10, 비띠 12)
 * - 피: 24장 (일반 피 22장 + 11월 오동 쌍피 + 12월 비 쌍피)
 */
export const STANDARD_HWATU_CARDS: readonly HwatuCard[] = [
  // ==================== 1월 (송학) ====================
  {
    id: '1-1',
    month: 1,
    indexInMonth: 1,
    monthName: '송학',
    name: '송학 광',
    category: 'gwang',
    piValue: 0,
    tags: [],
    description: '소나무와 붉은 해, 학이 그려진 1월 광',
  },
  {
    id: '1-2',
    month: 1,
    indexInMonth: 2,
    monthName: '송학',
    name: '송학 홍단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'hongdan',
    tags: ['hongdan'],
    description: '글씨가 적힌 붉은 띠 (홍단 1/3)',
  },
  {
    id: '1-3',
    month: 1,
    indexInMonth: 3,
    monthName: '송학',
    name: '송학 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '소나무 잎이 그려진 1월 일반 피',
  },
  {
    id: '1-4',
    month: 1,
    indexInMonth: 4,
    monthName: '송학',
    name: '송학 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '소나무 가지가 그려진 1월 일반 피',
  },

  // ==================== 2월 (매조) ====================
  {
    id: '2-1',
    month: 2,
    indexInMonth: 1,
    monthName: '매조',
    name: '매조 꾀꼬리',
    category: 'yeol',
    piValue: 0,
    isGodori: true,
    tags: ['godori'],
    description: '매화 가지 위의 꾀꼬리 (고도리 1/3)',
  },
  {
    id: '2-2',
    month: 2,
    indexInMonth: 2,
    monthName: '매조',
    name: '매조 홍단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'hongdan',
    tags: ['hongdan'],
    description: '글씨가 적힌 붉은 띠 (홍단 2/3)',
  },
  {
    id: '2-3',
    month: 2,
    indexInMonth: 3,
    monthName: '매조',
    name: '매조 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '매화 꽃송이가 그려진 2월 일반 피',
  },
  {
    id: '2-4',
    month: 2,
    indexInMonth: 4,
    monthName: '매조',
    name: '매조 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '매화 가지가 그려진 2월 일반 피',
  },

  // ==================== 3월 (벚꽃) ====================
  {
    id: '3-1',
    month: 3,
    indexInMonth: 1,
    monthName: '벚꽃',
    name: '벚꽃 광',
    category: 'gwang',
    piValue: 0,
    tags: [],
    description: '벚꽃과 잔치 장막(만막)이 그려진 3월 광',
  },
  {
    id: '3-2',
    month: 3,
    indexInMonth: 2,
    monthName: '벚꽃',
    name: '벚꽃 홍단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'hongdan',
    tags: ['hongdan'],
    description: '글씨가 적힌 붉은 띠 (홍단 3/3)',
  },
  {
    id: '3-3',
    month: 3,
    indexInMonth: 3,
    monthName: '벚꽃',
    name: '벚꽃 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '만개한 벚꽃이 그려진 3월 일반 피',
  },
  {
    id: '3-4',
    month: 3,
    indexInMonth: 4,
    monthName: '벚꽃',
    name: '벚꽃 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '벚꽃 가지가 그려진 3월 일반 피',
  },

  // ==================== 4월 (흑싸리) ====================
  {
    id: '4-1',
    month: 4,
    indexInMonth: 1,
    monthName: '흑싸리',
    name: '흑싸리 두견새',
    category: 'yeol',
    piValue: 0,
    isGodori: true,
    tags: ['godori'],
    description: '등나무와 초승달, 두견새 (고도리 2/3)',
  },
  {
    id: '4-2',
    month: 4,
    indexInMonth: 2,
    monthName: '흑싸리',
    name: '흑싸리 초단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'chodan',
    tags: ['chodan'],
    description: '글씨 없는 붉은 띠 (초단 1/3)',
  },
  {
    id: '4-3',
    month: 4,
    indexInMonth: 3,
    monthName: '흑싸리',
    name: '흑싸리 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '늘어진 등나무 꽃이 그려진 4월 일반 피',
  },
  {
    id: '4-4',
    month: 4,
    indexInMonth: 4,
    monthName: '흑싸리',
    name: '흑싸리 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '등나무 덩굴이 그려진 4월 일반 피',
  },

  // ==================== 5월 (난초) ====================
  {
    id: '5-1',
    month: 5,
    indexInMonth: 1,
    monthName: '난초',
    name: '난초 팔교',
    category: 'yeol',
    piValue: 0,
    tags: [],
    description: '창포 꽃과 나무 다리(팔교)가 그려진 5월 열끗',
  },
  {
    id: '5-2',
    month: 5,
    indexInMonth: 2,
    monthName: '난초',
    name: '난초 초단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'chodan',
    tags: ['chodan'],
    description: '글씨 없는 붉은 띠 (초단 2/3)',
  },
  {
    id: '5-3',
    month: 5,
    indexInMonth: 3,
    monthName: '난초',
    name: '난초 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '창포 잎이 그려진 5월 일반 피',
  },
  {
    id: '5-4',
    month: 5,
    indexInMonth: 4,
    monthName: '난초',
    name: '난초 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '창포 꽃이 그려진 5월 일반 피',
  },

  // ==================== 6월 (목단) ====================
  {
    id: '6-1',
    month: 6,
    indexInMonth: 1,
    monthName: '목단',
    name: '목단 나비',
    category: 'yeol',
    piValue: 0,
    tags: [],
    description: '모란 꽃 위를 나는 나비가 그려진 6월 열끗',
  },
  {
    id: '6-2',
    month: 6,
    indexInMonth: 2,
    monthName: '목단',
    name: '목단 청단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'cheongdan',
    tags: ['cheongdan'],
    description: '푸른 띠 (청단 1/3)',
  },
  {
    id: '6-3',
    month: 6,
    indexInMonth: 3,
    monthName: '목단',
    name: '목단 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '붉은 모란이 그려진 6월 일반 피',
  },
  {
    id: '6-4',
    month: 6,
    indexInMonth: 4,
    monthName: '목단',
    name: '목단 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '모란 잎사귀가 그려진 6월 일반 피',
  },

  // ==================== 7월 (홍싸리) ====================
  {
    id: '7-1',
    month: 7,
    indexInMonth: 1,
    monthName: '홍싸리',
    name: '홍싸리 멧돼지',
    category: 'yeol',
    piValue: 0,
    tags: [],
    description: '싸리 숲 속 멧돼지가 그려진 7월 열끗',
  },
  {
    id: '7-2',
    month: 7,
    indexInMonth: 2,
    monthName: '홍싸리',
    name: '홍싸리 초단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'chodan',
    tags: ['chodan'],
    description: '글씨 없는 붉은 띠 (초단 3/3)',
  },
  {
    id: '7-3',
    month: 7,
    indexInMonth: 3,
    monthName: '홍싸리',
    name: '홍싸리 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '붉은 싸리 꽃이 그려진 7월 일반 피',
  },
  {
    id: '7-4',
    month: 7,
    indexInMonth: 4,
    monthName: '홍싸리',
    name: '홍싸리 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '싸리 덤불이 그려진 7월 일반 피',
  },

  // ==================== 8월 (공산) ====================
  {
    id: '8-1',
    month: 8,
    indexInMonth: 1,
    monthName: '공산',
    name: '공산 명월 광',
    category: 'gwang',
    piValue: 0,
    tags: [],
    description: '억새 언덕 위 보름달이 뜬 8월 광',
  },
  {
    id: '8-2',
    month: 8,
    indexInMonth: 2,
    monthName: '공산',
    name: '공산 기러기',
    category: 'yeol',
    piValue: 0,
    isGodori: true,
    tags: ['godori'],
    description: '하늘을 나는 세 마리 기러기 (고도리 3/3)',
  },
  {
    id: '8-3',
    month: 8,
    indexInMonth: 3,
    monthName: '공산',
    name: '공산 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '억새 언덕이 그려진 8월 일반 피',
  },
  {
    id: '8-4',
    month: 8,
    indexInMonth: 4,
    monthName: '공산',
    name: '공산 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '둥근 언덕이 그려진 8월 일반 피',
  },

  // ==================== 9월 (국진) ====================
  {
    id: '9-1',
    month: 9,
    indexInMonth: 1,
    monthName: '국진',
    name: '국진 술잔',
    category: 'yeol',
    piValue: 2,
    isGukjin: true,
    tags: ['gukjin'],
    description: '국화와 수(壽) 술잔 — 열끗 또는 쌍피로 선택 전환 가능',
  },
  {
    id: '9-2',
    month: 9,
    indexInMonth: 2,
    monthName: '국진',
    name: '국진 청단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'cheongdan',
    tags: ['cheongdan'],
    description: '푸른 띠 (청단 2/3)',
  },
  {
    id: '9-3',
    month: 9,
    indexInMonth: 3,
    monthName: '국진',
    name: '국진 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '노란 국화가 그려진 9월 일반 피',
  },
  {
    id: '9-4',
    month: 9,
    indexInMonth: 4,
    monthName: '국진',
    name: '국진 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '붉은 국화가 그려진 9월 일반 피',
  },

  // ==================== 10월 (단풍) ====================
  {
    id: '10-1',
    month: 10,
    indexInMonth: 1,
    monthName: '단풍',
    name: '단풍 사슴',
    category: 'yeol',
    piValue: 0,
    tags: [],
    description: '단풍나무 아래 사슴이 그려진 10월 열끗',
  },
  {
    id: '10-2',
    month: 10,
    indexInMonth: 2,
    monthName: '단풍',
    name: '단풍 청단',
    category: 'tti',
    piValue: 0,
    ribbonType: 'cheongdan',
    tags: ['cheongdan'],
    description: '푸른 띠 (청단 3/3)',
  },
  {
    id: '10-3',
    month: 10,
    indexInMonth: 3,
    monthName: '단풍',
    name: '단풍 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '붉은 단풍잎이 그려진 10월 일반 피',
  },
  {
    id: '10-4',
    month: 10,
    indexInMonth: 4,
    monthName: '단풍',
    name: '단풍 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '단풍 가지가 그려진 10월 일반 피',
  },

  // ==================== 11월 (오동) ====================
  {
    id: '11-1',
    month: 11,
    indexInMonth: 1,
    monthName: '오동',
    name: '오동 봉황 광',
    category: 'gwang',
    piValue: 0,
    tags: [],
    description: '오동나무와 봉황이 그려진 11월 광',
  },
  {
    id: '11-2',
    month: 11,
    indexInMonth: 2,
    monthName: '오동',
    name: '오동 쌍피',
    category: 'pi',
    piValue: 2,
    isDoublePi: true,
    tags: ['double-pi'],
    description: '노란 잎이 섞인 11월 쌍피 (피 2장 가치)',
  },
  {
    id: '11-3',
    month: 11,
    indexInMonth: 3,
    monthName: '오동',
    name: '오동 피 1',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '오동나무 잎이 그려진 11월 일반 피',
  },
  {
    id: '11-4',
    month: 11,
    indexInMonth: 4,
    monthName: '오동',
    name: '오동 피 2',
    category: 'pi',
    piValue: 1,
    tags: [],
    description: '검은 오동 잎이 그려진 11월 일반 피',
  },

  // ==================== 12월 (비) ====================
  {
    id: '12-1',
    month: 12,
    indexInMonth: 1,
    monthName: '비',
    name: '비광',
    category: 'gwang',
    piValue: 0,
    isBiGwang: true,
    tags: ['bi-gwang'],
    description: '우산을 쓴 선비와 버드나무가 그려진 12월 비광 (비3광 2점)',
  },
  {
    id: '12-2',
    month: 12,
    indexInMonth: 2,
    monthName: '비',
    name: '비 제비',
    category: 'yeol',
    piValue: 0,
    tags: [],
    description: '빗속을 나는 제비가 그려진 12월 열끗',
  },
  {
    id: '12-3',
    month: 12,
    indexInMonth: 3,
    monthName: '비',
    name: '비 띠',
    category: 'tti',
    piValue: 0,
    ribbonType: 'bi',
    tags: [],
    description: '12월 단독 띠 (홍/청/초단 미포함, 띠 장수에는 포함)',
  },
  {
    id: '12-4',
    month: 12,
    indexInMonth: 4,
    monthName: '비',
    name: '비 쌍피',
    category: 'pi',
    piValue: 2,
    isDoublePi: true,
    tags: ['double-pi'],
    description: '번개와 물결이 그려진 12월 쌍피 (피 2장 가치)',
  },
];

/** 보너스피 2장 (쌍피 + 삼피) */
export const BONUS_HWATU_CARDS: readonly HwatuCard[] = [
  {
    id: 'bonus-1',
    month: 0,
    indexInMonth: 1,
    monthName: '보너스',
    name: '보너스 쌍피',
    category: 'bonus',
    piValue: 2,
    isDoublePi: true,
    isBonus: true,
    tags: ['bonus-pi', 'double-pi'],
    description: '즉시 피 영역으로 획득 후 더미에서 1장 보충 (피 2장 가치)',
  },
  {
    id: 'bonus-2',
    month: 0,
    indexInMonth: 2,
    monthName: '보너스',
    name: '보너스 삼피',
    category: 'bonus',
    piValue: 3,
    isBonus: true,
    tags: ['bonus-pi', 'triple-pi'],
    description: '즉시 피 영역으로 획득 후 더미에서 1장 보충 (피 3장 가치)',
  },
];

/** 전체 화투패 50장 (기본 48장 + 보너스피 2장) */
export const HWATU_CARDS: readonly HwatuCard[] = [
  ...STANDARD_HWATU_CARDS,
  ...BONUS_HWATU_CARDS,
];

/** ID로 빠르게 카드를 조회하기 위한 맵 */
export const HWATU_CARD_MAP: ReadonlyMap<string, HwatuCard> = new Map(
  HWATU_CARDS.map((card) => [card.id, card])
);

/** Fisher-Yates 알고리즘으로 덱을 무작위 셔플하여 새 배열 반환 */
export function createShuffledDeck(
  options: { useBonusCards?: boolean; rng?: () => number } = {}
): HwatuCard[] {
  const { useBonusCards = true, rng = Math.random } = options;
  const source = useBonusCards ? HWATU_CARDS : STANDARD_HWATU_CARDS;
  const deck = [...source];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/**
 * 맞고 초기 패 분배 (INIT 단계)
 * - 바닥 8장, 플레이어 10장, AI 10장, 중앙 더미 20장(보너스피 포함 시 22장)
 * - 바닥에 보너스피가 깔리면 선(플레이어)의 획득 피로 이동하고 더미에서 보충
 */
export interface InitialDeal {
  playerHand: HwatuCard[];
  aiHand: HwatuCard[];
  floor: HwatuCard[];
  deck: HwatuCard[];
  /** 바닥에 깔려 선이 즉시 획득한 보너스피 */
  initialBonusPi: HwatuCard[];
}

export function dealInitialCards(
  options: { useBonusCards?: boolean; rng?: () => number } = {}
): InitialDeal {
  const shuffled = createShuffledDeck(options);
  const rawFloor = shuffled.slice(0, 8);
  const playerHand = shuffled.slice(8, 18);
  const aiHand = shuffled.slice(18, 28);
  const deck = shuffled.slice(28);

  // 바닥에 깔린 보너스피는 즉시 분리하고 일반 패가 나올 때까지 더미에서 보충
  const floor: HwatuCard[] = [];
  const initialBonusPi: HwatuCard[] = [];

  for (const card of rawFloor) {
    if (card.isBonus) {
      initialBonusPi.push(card);
    } else {
      floor.push(card);
    }
  }

  while (floor.length < 8 && deck.length > 0) {
    const next = deck.shift()!;
    if (next.isBonus) {
      initialBonusPi.push(next);
    } else {
      floor.push(next);
    }
  }

  return {
    playerHand: sortCardsByMonth(playerHand),
    aiHand: sortCardsByMonth(aiHand),
    floor,
    deck,
    initialBonusPi,
  };
}

/** 패를 월 순 → 월 내 순번 순으로 정렬 (보너스피는 맨 뒤 배치) */
export function sortCardsByMonth(cards: readonly HwatuCard[]): HwatuCard[] {
  return [...cards].sort((a, b) => {
    const monthA = a.month === 0 ? 99 : a.month;
    const monthB = b.month === 0 ? 99 : b.month;
    if (monthA !== monthB) return monthA - monthB;
    return a.indexInMonth - b.indexInMonth;
  });
}

/** 특정 패 목록에서 총통(같은 월 4장 보유, 보너스피 제외) 월 목록을 반환 */
export function detectChongtongMonths(cards: readonly HwatuCard[]): HwatuMonth[] {
  const counts = new Map<HwatuMonth, number>();
  for (const card of cards) {
    if (card.month === 0) continue;
    counts.set(card.month, (counts.get(card.month) ?? 0) + 1);
  }
  const months: HwatuMonth[] = [];
  for (const [month, count] of counts.entries()) {
    if (count === 4) {
      months.push(month);
    }
  }
  return months.sort((a, b) => a - b);
}
