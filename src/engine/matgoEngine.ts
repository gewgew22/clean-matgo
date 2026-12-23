import {
  dealInitialCards,
  detectChongtongMonths,
  sortCardsByMonth,
} from '../data/cards';
import {
  DEFAULT_RULE_SETTINGS,
  type AIDifficulty,
  type CapturedCards,
  type GamePhase,
  type HwatuCard,
  type HwatuMonth,
  type RuleSettings,
} from '../types/game';
import {
  calculateFinalSettlement,
  calculateScore,
  type FinalSettlement,
} from './scoreCalculator';

export type PlayerId = 'player' | 'ai';

export type SpecialEventType =
  | 'JJOK'
  | 'PPEOK'
  | 'PPEOK_EAT'
  | 'TTADAK'
  | 'PANSSEURI'
  | 'BOMB'
  | 'SHAKE'
  | 'BONUS_PI'
  | 'THREE_PPEOK'
  | 'CHONGTONG'
  | 'NAGARI'
  | 'GO'
  | 'STOP';

export interface SpecialEvent {
  type: SpecialEventType;
  actor: PlayerId;
  label: string;
}

export interface PlayerState {
  hand: HwatuCard[];
  captured: CapturedCards;
  goCount: number;
  lastGoScore: number;
  ppeokCount: number;
  shakeCount: number;
  bombTokens: number;
  gukjinAsPi: boolean;
  gukjinDecided: boolean;
  money: number;
}

export interface PendingFloorChoice {
  actor: PlayerId;
  source: 'hand' | 'deck';
  playedCard: HwatuCard;
  options: HwatuCard[];
  /** 손패 매칭이 끝난 뒤 더미 선택으로 넘어왔을 때, 손패에서 임시 확보한 패 목록 */
  pendingHandCapture?: HwatuCard[];
  /** 손패가 바닥에 0장 매칭되어 내려놓은 패 (쪽 판정용) */
  handPlacedCard?: HwatuCard;
  /** 손패가 바닥 1장 매칭되어 짝을 이룬 패들 (뻑 판정용) */
  handPairedCards?: HwatuCard[];
  /** 손패 제출이 이미 폭탄이었는지 여부 */
  wasBomb?: boolean;
}

export interface GameResult {
  winner: PlayerId | null; // null이면 나가리
  reason: 'STOP' | 'THREE_PPEOK' | 'CHONGTONG' | 'NAGARI' | 'AUTO_STOP';
  settlement: FinalSettlement | null;
  fixedScore?: number;
  payout: number;
  message: string;
}

export interface MatgoGameState {
  phase: GamePhase;
  turn: PlayerId;
  floor: HwatuCard[];
  deck: HwatuCard[];
  players: Record<PlayerId, PlayerState>;
  pendingChoice: PendingFloorChoice | null;
  lastEvents: SpecialEvent[];
  lastFlippedCard: HwatuCard | null;
  nagariMultiplier: number;
  settings: RuleSettings;
  result: GameResult | null;
  turnNumber: number;
}

export function createEmptyCaptured(): CapturedCards {
  return { gwang: [], yeol: [], tti: [], pi: [] };
}

function getOpponent(actor: PlayerId): PlayerId {
  return actor === 'player' ? 'ai' : 'player';
}

function addCardsToCaptured(
  captured: CapturedCards,
  cards: readonly HwatuCard[]
): CapturedCards {
  const next: CapturedCards = {
    gwang: [...captured.gwang],
    yeol: [...captured.yeol],
    tti: [...captured.tti],
    pi: [...captured.pi],
  };

  for (const card of cards) {
    if (card.category === 'gwang') {
      next.gwang.push(card);
    } else if (card.category === 'yeol') {
      next.yeol.push(card);
    } else if (card.category === 'tti') {
      next.tti.push(card);
    } else {
      // pi 또는 bonus는 모두 pi 슬롯에 적재
      next.pi.push(card);
    }
  }
  return next;
}

/** 상대방의 획득 피에서 count장(일반 피 우선) 뺏어오기 */
function stealOpponentPi(
  players: Record<PlayerId, PlayerState>,
  actor: PlayerId,
  count: number
): Record<PlayerId, PlayerState> {
  if (count <= 0) return players;
  const oppId = getOpponent(actor);
  const oppPi = [...players[oppId].captured.pi];
  if (oppPi.length === 0) return players;

  const stolen: HwatuCard[] = [];
  for (let i = 0; i < count; i++) {
    if (oppPi.length === 0) break;
    // 일반 피(piValue === 1)를 우선 뺏고, 없으면 가장 가치 낮은 피 선택
    let pickIdx = oppPi.findIndex((c) => c.piValue === 1);
    if (pickIdx === -1) {
      pickIdx = oppPi.findIndex((c) => c.piValue === 2);
    }
    if (pickIdx === -1) {
      pickIdx = 0;
    }
    stolen.push(oppPi.splice(pickIdx, 1)[0]);
  }

  return {
    ...players,
    [oppId]: {
      ...players[oppId],
      captured: {
        ...players[oppId].captured,
        pi: oppPi,
      },
    },
    [actor]: {
      ...players[actor],
      captured: addCardsToCaptured(players[actor].captured, stolen),
    },
  };
}

/** 카드 선택 우선순위 점수 (AI 및 바닥 2장 자동 선택용) */
export function evaluateCardPriority(card: HwatuCard): number {
  if (card.category === 'gwang') return card.isBiGwang ? 85 : 100;
  if (card.isGodori) return 80;
  if (card.isGukjin) return 75;
  if (card.isDoublePi || card.piValue >= 2) return 70;
  if (card.category === 'tti') return 55;
  if (card.category === 'yeol') return 50;
  return 20;
}

/** 손패에서 특정 월로 폭탄(손패 3장 + 바닥 1장)이 가능한지 확인 */
export function canBombMonth(
  hand: readonly HwatuCard[],
  floor: readonly HwatuCard[],
  month: HwatuMonth
): boolean {
  if (month === 0) return false;
  const handCount = hand.filter((c) => c.month === month).length;
  const floorCount = floor.filter((c) => c.month === month).length;
  return handCount === 3 && floorCount === 1;
}

/** 손패에서 특정 월로 흔들기(손패 3장 + 바닥 0장)가 가능한지 확인 */
export function canShakeMonth(
  hand: readonly HwatuCard[],
  floor: readonly HwatuCard[],
  month: HwatuMonth
): boolean {
  if (month === 0) return false;
  const handCount = hand.filter((c) => c.month === month).length;
  const floorCount = floor.filter((c) => c.month === month).length;
  return handCount === 3 && floorCount === 0;
}

/** 새 게임 초기 상태 생성 (셔플, 분배, 바닥 보너스피 처리, 총통 검사) */
export function createInitialGameState(
  options: {
    settings?: Partial<RuleSettings>;
    playerMoney?: number;
    aiMoney?: number;
    nagariMultiplier?: number;
    firstTurn?: PlayerId;
    rng?: () => number;
  } = {}
): MatgoGameState {
  const settings: RuleSettings = {
    ...DEFAULT_RULE_SETTINGS,
    ...options.settings,
  };
  const firstTurn: PlayerId = options.firstTurn ?? 'player';
  const nagariMultiplier = options.nagariMultiplier ?? 1;

  const deal = dealInitialCards({
    useBonusCards: settings.useBonusCards,
    rng: options.rng,
  });

  const playerState: PlayerState = {
    hand: deal.playerHand,
    captured:
      firstTurn === 'player' && deal.initialBonusPi.length > 0
        ? addCardsToCaptured(createEmptyCaptured(), deal.initialBonusPi)
        : createEmptyCaptured(),
    goCount: 0,
    lastGoScore: 0,
    ppeokCount: 0,
    shakeCount: 0,
    bombTokens: 0,
    gukjinAsPi: true,
    gukjinDecided: false,
    money: options.playerMoney ?? settings.initialMoney,
  };

  const aiState: PlayerState = {
    hand: deal.aiHand,
    captured:
      firstTurn === 'ai' && deal.initialBonusPi.length > 0
        ? addCardsToCaptured(createEmptyCaptured(), deal.initialBonusPi)
        : createEmptyCaptured(),
    goCount: 0,
    lastGoScore: 0,
    ppeokCount: 0,
    shakeCount: 0,
    bombTokens: 0,
    gukjinAsPi: true,
    gukjinDecided: false,
    money: options.aiMoney ?? settings.initialMoney,
  };

  const lastEvents: SpecialEvent[] = [];
  if (deal.initialBonusPi.length > 0) {
    lastEvents.push({
      type: 'BONUS_PI',
      actor: firstTurn,
      label: `바닥 보너스피 ${deal.initialBonusPi.length}장 즉시 획득!`,
    });
  }

  let state: MatgoGameState = {
    phase: firstTurn === 'player' ? 'PLAYER_TURN' : 'AI_TURN',
    turn: firstTurn,
    floor: deal.floor,
    deck: deal.deck,
    players: { player: playerState, ai: aiState },
    pendingChoice: null,
    lastEvents,
    lastFlippedCard: null,
    nagariMultiplier,
    settings,
    result: null,
    turnNumber: 1,
  };

  // 총통(같은 월 4장) 즉시 승리 검사
  if (settings.chongtongWin) {
    const playerChongtong = detectChongtongMonths(playerState.hand);
    const aiChongtong = detectChongtongMonths(aiState.hand);
    if (playerChongtong.length > 0) {
      state = finalizeInstantWin(
        state,
        'player',
        'CHONGTONG',
        10,
        `${playerChongtong[0]}월 총통! 즉시 승리 (10점)`
      );
    } else if (aiChongtong.length > 0) {
      state = finalizeInstantWin(
        state,
        'ai',
        'CHONGTONG',
        10,
        `AI ${aiChongtong[0]}월 총통! 즉시 승리 (10점)`
      );
    }
  }

  return state;
}

/** 총통 / 3뻑 등 즉시 승리 정산 처리 */
function finalizeInstantWin(
  state: MatgoGameState,
  winner: PlayerId,
  reason: 'CHONGTONG' | 'THREE_PPEOK',
  fixedScore: number,
  message: string
): MatgoGameState {
  const loser = getOpponent(winner);
  const scoreWithNagari = fixedScore * state.nagariMultiplier;
  const rawPayout = scoreWithNagari * state.settings.pointValue;
  const actualPayout = Math.min(rawPayout, state.players[loser].money);

  return {
    ...state,
    phase: 'RESULT',
    lastEvents: [
      ...state.lastEvents,
      { type: reason, actor: winner, label: message },
    ],
    players: {
      ...state.players,
      [winner]: {
        ...state.players[winner],
        money: state.players[winner].money + actualPayout,
      },
      [loser]: {
        ...state.players[loser],
        money: state.players[loser].money - actualPayout,
      },
    },
    result: {
      winner,
      reason,
      settlement: null,
      fixedScore: scoreWithNagari,
      payout: actualPayout,
      message,
    },
  };
}

/** 스톱/자동스톱 최종 정산 */
function finalizeStopWin(
  state: MatgoGameState,
  winner: PlayerId,
  reason: 'STOP' | 'AUTO_STOP'
): MatgoGameState {
  const loser = getOpponent(winner);
  const settlement = calculateFinalSettlement({
    winnerCaptured: state.players[winner].captured,
    loserCaptured: state.players[loser].captured,
    winnerGoCount: state.players[winner].goCount,
    loserGoCount: state.players[loser].goCount,
    winnerShakeCount: state.players[winner].shakeCount,
    winnerGukjinAsPi: state.players[winner].gukjinAsPi,
    loserGukjinAsPi: state.players[loser].gukjinAsPi,
    autoOptimizeGukjin: state.settings.autoGukjinToPi,
    nagariMultiplier: state.nagariMultiplier,
    pointValue: state.settings.pointValue,
  });

  const actualPayout = Math.min(settlement.payout, state.players[loser].money);
  const label =
    winner === 'player'
      ? `스톱! ${settlement.finalScore}점 승리`
      : `AI 스톱! ${settlement.finalScore}점 패배`;

  return {
    ...state,
    phase: 'RESULT',
    lastEvents: [...state.lastEvents, { type: 'STOP', actor: winner, label }],
    players: {
      ...state.players,
      [winner]: {
        ...state.players[winner],
        money: state.players[winner].money + actualPayout,
      },
      [loser]: {
        ...state.players[loser],
        money: state.players[loser].money - actualPayout,
      },
    },
    result: {
      winner,
      reason,
      settlement,
      payout: actualPayout,
      message: label,
    },
  };
}

/** 손패의 보너스피 사용: 즉시 피 영역 획득 + 더미 1장 보충 (턴 유지) */
export function playBonusCard(
  state: MatgoGameState,
  actor: PlayerId,
  cardId: string
): MatgoGameState {
  const player = state.players[actor];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card || !card.isBonus) return state;

  let nextHand = player.hand.filter((c) => c.id !== cardId);
  let nextCaptured = addCardsToCaptured(player.captured, [card]);
  const nextDeck = [...state.deck];
  const events: SpecialEvent[] = [
    { type: 'BONUS_PI', actor, label: `${card.name} 획득! (+1장 보충)` },
  ];

  // 더미에서 일반 패가 나올 때까지 보충 (연속 보너스피도 즉시 획득)
  while (nextDeck.length > 0) {
    const drawn = nextDeck.shift()!;
    if (drawn.isBonus) {
      nextCaptured = addCardsToCaptured(nextCaptured, [drawn]);
      events.push({
        type: 'BONUS_PI',
        actor,
        label: `연속 ${drawn.name} 획득!`,
      });
    } else {
      nextHand = sortCardsByMonth([...nextHand, drawn]);
      break;
    }
  }

  return {
    ...state,
    deck: nextDeck,
    lastEvents: events,
    players: {
      ...state.players,
      [actor]: {
        ...player,
        hand: nextHand,
        captured: nextCaptured,
      },
    },
  };
}

/** 턴 종료 후 점수·국진·고/스톱·나가리·턴 교대 판정 */
function finishTurnAndEvaluate(
  state: MatgoGameState,
  actor: PlayerId,
  events: SpecialEvent[],
  stolenPiCount: number,
  didPpeok: boolean
): MatgoGameState {
  let players = state.players;
  const floor = state.floor;

  // 판쓸이 체크: 바닥이 0장이 되었고 마지막 턴이 아닌 경우 피 1장 추가 뺏기
  const isFinalTurnOfGame =
    players.player.hand.length === 0 &&
    players.player.bombTokens === 0 &&
    players.ai.hand.length === 0 &&
    players.ai.bombTokens === 0;

  let totalSteal = stolenPiCount;
  if (floor.length === 0 && !isFinalTurnOfGame && !didPpeok) {
    totalSteal += 1;
    events.push({ type: 'PANSSEURI', actor, label: '판쓸이! (피 +1)' });
  }

  if (totalSteal > 0) {
    players = stealOpponentPi(players, actor, totalSteal);
  }

  let nextState: MatgoGameState = {
    ...state,
    players,
    lastEvents: events,
    pendingChoice: null,
  };

  // 3뻑 즉시 승리 체크
  if (
    didPpeok &&
    state.settings.threePpeokWin &&
    nextState.players[actor].ppeokCount >= 3
  ) {
    return finalizeInstantWin(
      nextState,
      actor,
      'THREE_PPEOK',
      7,
      actor === 'player' ? '3뻑 달성! 즉시 승리 (7점)' : 'AI 3뻑 달성! 패배 (7점)'
    );
  }

  // 9월 국진 수동 선택 체크 (플레이어만 모달 노출, autoGukjinToPi가 꺼져 있을 때)
  const actorState = nextState.players[actor];
  const hasGukjin =
    actorState.captured.yeol.some((c) => c.isGukjin) ||
    actorState.captured.pi.some((c) => c.isGukjin);
  if (
    actor === 'player' &&
    !state.settings.autoGukjinToPi &&
    hasGukjin &&
    !actorState.gukjinDecided
  ) {
    return {
      ...nextState,
      phase: 'GUKJIN_DECISION',
    };
  }

  return evaluateScoreOrAdvanceTurn(nextState, actor);
}

/** 점수 계산 → 고/스톱 여부 또는 다음 턴 전환 */
function evaluateScoreOrAdvanceTurn(
  state: MatgoGameState,
  actor: PlayerId
): MatgoGameState {
  const actorState = state.players[actor];
  const score = calculateScore(actorState.captured, {
    gukjinAsPi: actorState.gukjinAsPi,
    autoOptimizeGukjin: state.settings.autoGukjinToPi,
  });

  const actorHasTurnsLeft =
    actorState.hand.length > 0 || actorState.bombTokens > 0;

  // 7점 이상 & 이전 고 점수보다 높으면 고/스톱 발동
  if (score.totalScore >= 7 && score.totalScore > actorState.lastGoScore) {
    if (!actorHasTurnsLeft) {
      // 마지막 패로 7점 이상 달성 시 고 불가 → 자동 스톱
      return finalizeStopWin(state, actor, 'AUTO_STOP');
    }

    if (actor === 'player') {
      return {
        ...state,
        phase: 'GO_STOP_DECISION',
      };
    }

    // AI 고/스톱 의사결정
    const oppScore = calculateScore(state.players.player.captured, {
      gukjinAsPi: state.players.player.gukjinAsPi,
      autoOptimizeGukjin: state.settings.autoGukjinToPi,
    }).totalScore;

    const shouldAiGo =
      actorState.goCount < 2 &&
      oppScore <= 4 &&
      actorState.hand.length >= 2 &&
      score.totalScore < 12;

    return decideGoStop(state, shouldAiGo ? 'go' : 'stop');
  }

  // 양쪽 모두 낼 패와 공패가 없으면 나가리
  const nextActor = getOpponent(actor);
  const playerDone =
    state.players.player.hand.length === 0 &&
    state.players.player.bombTokens === 0;
  const aiDone =
    state.players.ai.hand.length === 0 && state.players.ai.bombTokens === 0;

  if (playerDone && aiDone) {
    return {
      ...state,
      phase: 'RESULT',
      lastEvents: [
        ...state.lastEvents,
        { type: 'NAGARI', actor, label: '나가리! (다음 판 2배)' },
      ],
      result: {
        winner: null,
        reason: 'NAGARI',
        settlement: null,
        payout: 0,
        message: state.settings.nagariDouble
          ? '나가리! 다음 판 점수가 2배가 됩니다.'
          : '나가리! 무승부로 종료되었습니다.',
      },
    };
  }

  // 다음 차례 플레이어에게 턴 넘김 (만약 상대가 패가 없으면 현재 플레이어 유지)
  const targetTurn =
    state.players[nextActor].hand.length > 0 ||
    state.players[nextActor].bombTokens > 0
      ? nextActor
      : actor;

  return {
    ...state,
    turn: targetTurn,
    phase: targetTurn === 'player' ? 'PLAYER_TURN' : 'AI_TURN',
    turnNumber: state.turnNumber + 1,
  };
}

/** 더미 1장 오픈 및 최종 매칭(쪽, 뻑, 따닥, 뻑 먹기, 바닥 2장 선택) 처리 */
function resolveDeckFlip(
  state: MatgoGameState,
  actor: PlayerId,
  handContext: {
    capturedFromHand: HwatuCard[];
    placedOnFloor?: HwatuCard;
    pairedFromHand?: HwatuCard[];
    events: SpecialEvent[];
    stolenPiCount: number;
    wasBomb?: boolean;
  }
): MatgoGameState {
  const deck = [...state.deck];
  let floor = [...state.floor];
  let players = state.players;
  const events = [...handContext.events];
  let stolenPiCount = handContext.stolenPiCount;
  let capturedThisTurn = [...handContext.capturedFromHand];

  // 더미에서 보너스피가 나오면 즉시 획득하고 일반 패가 나올 때까지 오픈
  let flipped: HwatuCard | undefined;
  while (deck.length > 0) {
    const candidate = deck.shift()!;
    if (candidate.isBonus) {
      capturedThisTurn.push(candidate);
      events.push({
        type: 'BONUS_PI',
        actor,
        label: `더미 ${candidate.name} 획득!`,
      });
    } else {
      flipped = candidate;
      break;
    }
  }

  if (!flipped) {
    // 더미가 비어 있으면 손패에서 획득한 패만 적재하고 턴 종료
    if (capturedThisTurn.length > 0) {
      players = {
        ...players,
        [actor]: {
          ...players[actor],
          captured: addCardsToCaptured(players[actor].captured, capturedThisTurn),
        },
      };
    }
    return finishTurnAndEvaluate(
      { ...state, deck, floor, players, lastFlippedCard: null },
      actor,
      events,
      stolenPiCount,
      false
    );
  }

  // 1) 쪽(JJOK) 체크: 손패가 바닥에 0장 매칭되어 내려놓았는데, 더미 패가 같은 월인 경우
  if (
    handContext.placedOnFloor &&
    handContext.placedOnFloor.month === flipped.month
  ) {
    floor = floor.filter((c) => c.id !== handContext.placedOnFloor!.id);
    capturedThisTurn.push(handContext.placedOnFloor, flipped);
    stolenPiCount += 1;
    events.push({ type: 'JJOK', actor, label: '쪽! (피 +1)' });

    players = {
      ...players,
      [actor]: {
        ...players[actor],
        captured: addCardsToCaptured(players[actor].captured, capturedThisTurn),
      },
    };
    return finishTurnAndEvaluate(
      { ...state, deck, floor, players, lastFlippedCard: flipped },
      actor,
      events,
      stolenPiCount,
      false
    );
  }

  // 2) 뻑(PPEOK) / 따닥(TTADAK) 체크: 손패가 바닥 1장과 짝을 이뤘는데 더미가 같은 월인 경우
  if (
    handContext.pairedFromHand &&
    handContext.pairedFromHand.length === 2 &&
    handContext.pairedFromHand[0].month === flipped.month
  ) {
    const remainingSameMonthOnFloor = floor.filter(
      (c) => c.month === flipped.month
    );

    if (remainingSameMonthOnFloor.length === 1) {
      // 원래 바닥에 2장 있었던 월 → 손패 + 더미까지 4장 모두 획득 = 따닥!
      floor = floor.filter((c) => c.month !== flipped.month);
      capturedThisTurn.push(
        ...handContext.pairedFromHand,
        remainingSameMonthOnFloor[0],
        flipped
      );
      stolenPiCount += 1;
      events.push({ type: 'TTADAK', actor, label: '따닥! (피 +1)' });

      players = {
        ...players,
        [actor]: {
          ...players[actor],
          captured: addCardsToCaptured(players[actor].captured, capturedThisTurn),
        },
      };
      return finishTurnAndEvaluate(
        { ...state, deck, floor, players, lastFlippedCard: flipped },
        actor,
        events,
        stolenPiCount,
        false
      );
    }

    // 원래 바닥에 1장만 있던 월 → 3장이 바닥에 남음 = 뻑!
    floor = [...floor, ...handContext.pairedFromHand, flipped];
    const nextPpeokCount = players[actor].ppeokCount + 1;
    events.push({
      type: 'PPEOK',
      actor,
      label: nextPpeokCount >= 3 ? '3뻑!' : `뻑! (${nextPpeokCount}회)`,
    });

    // 뻑이라도 더미에서 먼저 나온 보너스피 등 별도 획득 패는 적재
    const nonPairedCaptured = capturedThisTurn.filter(
      (c) => !handContext.pairedFromHand!.some((p) => p.id === c.id)
    );
    players = {
      ...players,
      [actor]: {
        ...players[actor],
        ppeokCount: nextPpeokCount,
        captured: addCardsToCaptured(players[actor].captured, nonPairedCaptured),
      },
    };
    return finishTurnAndEvaluate(
      { ...state, deck, floor, players, lastFlippedCard: flipped },
      actor,
      events,
      stolenPiCount,
      true
    );
  }

  // 손패에서 짝 맞춘 패가 뻑이 아니므로 확정 획득 목록에 합류
  if (handContext.pairedFromHand && handContext.pairedFromHand.length > 0) {
    capturedThisTurn.push(...handContext.pairedFromHand);
  }

  // 3) 일반 더미 패 바닥 매칭 검사
  const floorMatches = floor.filter((c) => c.month === flipped.month);

  if (floorMatches.length === 0) {
    floor = [...floor, flipped];
  } else if (floorMatches.length === 1) {
    floor = floor.filter((c) => c.id !== floorMatches[0].id);
    capturedThisTurn.push(flipped, floorMatches[0]);
  } else if (floorMatches.length === 2) {
    // 바닥에 같은 월 2장 → 플레이어는 선택 모달, AI는 자동 선택
    if (actor === 'player') {
      return {
        ...state,
        deck,
        floor,
        players,
        lastFlippedCard: flipped,
        lastEvents: events,
        phase: 'SELECT_FLOOR_CARD',
        pendingChoice: {
          actor,
          source: 'deck',
          playedCard: flipped,
          options: floorMatches,
          pendingHandCapture: capturedThisTurn,
        },
      };
    }
    const best = [...floorMatches].sort(
      (a, b) => evaluateCardPriority(b) - evaluateCardPriority(a)
    )[0];
    floor = floor.filter((c) => c.id !== best.id);
    capturedThisTurn.push(flipped, best);
  } else {
    // 바닥에 3장(뻑 쌓인 월) → 4장 전부 획득 + 상대 피 1장 뺏기!
    floor = floor.filter((c) => c.month !== flipped.month);
    capturedThisTurn.push(flipped, ...floorMatches);
    stolenPiCount += 1;
    events.push({ type: 'PPEOK_EAT', actor, label: '뻑 먹기! (피 +1)' });
  }

  if (capturedThisTurn.length > 0) {
    players = {
      ...players,
      [actor]: {
        ...players[actor],
        captured: addCardsToCaptured(players[actor].captured, capturedThisTurn),
      },
    };
  }

  return finishTurnAndEvaluate(
    { ...state, deck, floor, players, lastFlippedCard: flipped },
    actor,
    events,
    stolenPiCount,
    false
  );
}

/** 손패에서 카드 1장(또는 폭탄 3장) 제출 */
export function playHandCard(
  state: MatgoGameState,
  actor: PlayerId,
  cardId: string,
  options: { bomb?: boolean; shake?: boolean } = {}
): MatgoGameState {
  if (state.phase !== 'PLAYER_TURN' && state.phase !== 'AI_TURN') {
    return state;
  }
  if (state.turn !== actor) return state;

  const player = state.players[actor];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return state;

  // 보너스피 제출 시 즉시 획득 + 보충 (턴 유지)
  if (card.isBonus) {
    return playBonusCard(state, actor, cardId);
  }

  const events: SpecialEvent[] = [];
  let stolenPiCount = 0;

  // 1) 폭탄 실행 (손패 3장 + 바닥 1장)
  if (options.bomb && canBombMonth(player.hand, state.floor, card.month)) {
    const bombCards = player.hand.filter((c) => c.month === card.month);
    const floorTarget = state.floor.find((c) => c.month === card.month)!;
    const nextHand = player.hand.filter((c) => c.month !== card.month);
    const nextFloor = state.floor.filter((c) => c.id !== floorTarget.id);

    events.push({
      type: 'BOMB',
      actor,
      label: `${card.month}월 폭탄! (피 +1, 공패 2회)`,
    });
    stolenPiCount += 1;

    const updatedState: MatgoGameState = {
      ...state,
      floor: nextFloor,
      players: {
        ...state.players,
        [actor]: {
          ...player,
          hand: nextHand,
          shakeCount: player.shakeCount + 1,
          bombTokens: player.bombTokens + 2,
        },
      },
    };

    return resolveDeckFlip(updatedState, actor, {
      capturedFromHand: [...bombCards, floorTarget],
      events,
      stolenPiCount,
      wasBomb: true,
    });
  }

  // 2) 흔들기 선언 (손패 3장 + 바닥 0장)
  let nextShakeCount = player.shakeCount;
  if (options.shake && canShakeMonth(player.hand, state.floor, card.month)) {
    nextShakeCount += 1;
    events.push({
      type: 'SHAKE',
      actor,
      label: `${card.month}월 흔들기! (×2배)`,
    });
  }

  const nextHand = player.hand.filter((c) => c.id !== cardId);
  const floorMatches = state.floor.filter((c) => c.month === card.month);

  const baseState: MatgoGameState = {
    ...state,
    players: {
      ...state.players,
      [actor]: {
        ...player,
        hand: nextHand,
        shakeCount: nextShakeCount,
      },
    },
  };

  // 바닥 0장 매칭 → 바닥에 내려놓고 더미 오픈
  if (floorMatches.length === 0) {
    return resolveDeckFlip(
      { ...baseState, floor: [...state.floor, card] },
      actor,
      {
        capturedFromHand: [],
        placedOnFloor: card,
        events,
        stolenPiCount,
      }
    );
  }

  // 바닥 1장 매칭 → 짝 임시 확보 후 더미 오픈 (뻑/일반 판정)
  if (floorMatches.length === 1) {
    const nextFloor = state.floor.filter((c) => c.id !== floorMatches[0].id);
    return resolveDeckFlip({ ...baseState, floor: nextFloor }, actor, {
      capturedFromHand: [],
      pairedFromHand: [card, floorMatches[0]],
      events,
      stolenPiCount,
    });
  }

  // 바닥 2장 매칭 → 플레이어 선택 모달 or AI 자동 선택
  if (floorMatches.length === 2) {
    if (actor === 'player') {
      return {
        ...baseState,
        phase: 'SELECT_FLOOR_CARD',
        lastEvents: events,
        pendingChoice: {
          actor,
          source: 'hand',
          playedCard: card,
          options: floorMatches,
        },
      };
    }

    const best = [...floorMatches].sort(
      (a, b) => evaluateCardPriority(b) - evaluateCardPriority(a)
    )[0];
    const nextFloor = state.floor.filter((c) => c.id !== best.id);
    return resolveDeckFlip({ ...baseState, floor: nextFloor }, actor, {
      capturedFromHand: [],
      pairedFromHand: [card, best],
      events,
      stolenPiCount,
    });
  }

  // 바닥 3장 매칭 (뻑 쌓인 월 먹기) → 4장 모두 획득 + 상대 피 1장 뺏기
  const nextFloor = state.floor.filter((c) => c.month !== card.month);
  events.push({ type: 'PPEOK_EAT', actor, label: '뻑 먹기! (피 +1)' });
  stolenPiCount += 1;

  return resolveDeckFlip({ ...baseState, floor: nextFloor }, actor, {
    capturedFromHand: [card, ...floorMatches],
    events,
    stolenPiCount,
  });
}

/** 폭탄 후 공패(빈 턴 넘기기): 손패 제출 없이 바로 더미 1장 오픈 */
export function playBombToken(
  state: MatgoGameState,
  actor: PlayerId
): MatgoGameState {
  if (state.turn !== actor) return state;
  const player = state.players[actor];
  if (player.bombTokens <= 0) return state;

  const updated: MatgoGameState = {
    ...state,
    players: {
      ...state.players,
      [actor]: {
        ...player,
        bombTokens: player.bombTokens - 1,
      },
    },
  };

  return resolveDeckFlip(updated, actor, {
    capturedFromHand: [],
    events: [{ type: 'BOMB', actor, label: '공패 사용 (더미 오픈)' }],
    stolenPiCount: 0,
  });
}

/** 바닥 2장 매칭 선택 완료 처리 */
export function selectFloorCard(
  state: MatgoGameState,
  chosenFloorCardId: string
): MatgoGameState {
  if (state.phase !== 'SELECT_FLOOR_CARD' || !state.pendingChoice) {
    return state;
  }

  const choice = state.pendingChoice;
  const chosen = choice.options.find((c) => c.id === chosenFloorCardId);
  if (!chosen) return state;

  const nextFloor = state.floor.filter((c) => c.id !== chosen.id);

  if (choice.source === 'hand') {
    return resolveDeckFlip(
      { ...state, floor: nextFloor, pendingChoice: null },
      choice.actor,
      {
        capturedFromHand: [],
        pairedFromHand: [choice.playedCard, chosen],
        events: state.lastEvents,
        stolenPiCount: 0,
      }
    );
  }

  // source === 'deck'
  const allCaptured = [
    ...(choice.pendingHandCapture ?? []),
    choice.playedCard,
    chosen,
  ];
  const players: Record<PlayerId, PlayerState> = {
    ...state.players,
    [choice.actor]: {
      ...state.players[choice.actor],
      captured: addCardsToCaptured(
        state.players[choice.actor].captured,
        allCaptured
      ),
    },
  };

  return finishTurnAndEvaluate(
    { ...state, floor: nextFloor, players, pendingChoice: null },
    choice.actor,
    state.lastEvents,
    0,
    false
  );
}

/** 9월 국진 열끗/쌍피 수동 선택 처리 */
export function decideGukjin(
  state: MatgoGameState,
  asPi: boolean
): MatgoGameState {
  if (state.phase !== 'GUKJIN_DECISION') return state;
  const actor = state.turn;
  const updated: MatgoGameState = {
    ...state,
    players: {
      ...state.players,
      [actor]: {
        ...state.players[actor],
        gukjinAsPi: asPi,
        gukjinDecided: true,
      },
    },
  };
  return evaluateScoreOrAdvanceTurn(updated, actor);
}

/** 고/스톱 선택 처리 */
export function decideGoStop(
  state: MatgoGameState,
  decision: 'go' | 'stop'
): MatgoGameState {
  const actor = state.turn;
  if (decision === 'stop') {
    return finalizeStopWin(state, actor, 'STOP');
  }

  const actorState = state.players[actor];
  const currentScore = calculateScore(actorState.captured, {
    gukjinAsPi: actorState.gukjinAsPi,
    autoOptimizeGukjin: state.settings.autoGukjinToPi,
  }).totalScore;

  const nextGoCount = actorState.goCount + 1;
  const nextActor = getOpponent(actor);
  const targetTurn =
    state.players[nextActor].hand.length > 0 ||
    state.players[nextActor].bombTokens > 0
      ? nextActor
      : actor;

  return {
    ...state,
    turn: targetTurn,
    phase: targetTurn === 'player' ? 'PLAYER_TURN' : 'AI_TURN',
    turnNumber: state.turnNumber + 1,
    lastEvents: [
      ...state.lastEvents,
      {
        type: 'GO',
        actor,
        label: actor === 'player' ? `${nextGoCount}고!` : `AI ${nextGoCount}고!`,
      },
    ],
    players: {
      ...state.players,
      [actor]: {
        ...actorState,
        goCount: nextGoCount,
        lastGoScore: currentScore,
      },
    },
  };
}

/** AI 턴 1회 실행 (초급/중급/고급 난이도 지원) */
export function executeAiTurn(
  state: MatgoGameState,
  difficulty: AIDifficulty = state.settings.aiDifficulty
): MatgoGameState {
  if (state.phase !== 'AI_TURN' || state.turn !== 'ai') return state;

  let current = state;

  // 1) 손패에 보너스피가 있으면 먼저 사용
  const bonusInHand = current.players.ai.hand.find((c) => c.isBonus);
  if (bonusInHand) {
    current = playBonusCard(current, 'ai', bonusInHand.id);
    if (current.phase !== 'AI_TURN') return current;
  }

  const ai = current.players.ai;
  if (ai.hand.length === 0) {
    if (ai.bombTokens > 0) {
      return playBombToken(current, 'ai');
    }
    return current;
  }

  // 2) 폭탄 가능 월 확인 (중급/고급)
  if (difficulty !== 'beginner') {
    for (const card of ai.hand) {
      if (canBombMonth(ai.hand, current.floor, card.month)) {
        return playHandCard(current, 'ai', card.id, { bomb: true });
      }
    }
  }

  // 3) 초급: 무작위 제출
  if (difficulty === 'beginner') {
    const pick = ai.hand[Math.floor(Math.random() * ai.hand.length)];
    return playHandCard(current, 'ai', pick.id);
  }

  // 4) 중급/고급: 바닥 매칭 카드 우선 + 고득점 패 방어 휴리스틱
  const playerCaptured = current.players.player.captured;
  const playerGodoriCount = playerCaptured.yeol.filter((c) => c.isGodori).length;

  const scoredMoves = ai.hand.map((card) => {
    const matches = current.floor.filter((f) => f.month === card.month);
    let score = 0;

    if (matches.length === 3) {
      // 뻑 먹기 최우선!
      score += 220;
    } else if (matches.length > 0) {
      const bestFloor = Math.max(...matches.map(evaluateCardPriority));
      score += 100 + evaluateCardPriority(card) + bestFloor;
    } else {
      // 바닥에 매칭 안 될 때: 가치가 낮은 일반 피부터 버림
      score -= evaluateCardPriority(card);

      // 고급 난이도: 상대가 고도리 2장을 모았으면 남은 고도리 패를 절대 안 버림
      if (difficulty === 'advanced' && playerGodoriCount === 2 && card.isGodori) {
        score -= 150;
      }
      // 흔들기 가능 시 보너스
      if (canShakeMonth(ai.hand, current.floor, card.month)) {
        score += 35;
      }
    }

    return { card, score, canShake: canShakeMonth(ai.hand, current.floor, card.month) };
  });

  scoredMoves.sort((a, b) => b.score - a.score);
  const bestMove = scoredMoves[0];

  // 매칭 패가 없고 공패가 남아 있으면 공패로 턴 넘기기
  const hasAnyMatch = current.floor.some((f) => f.month === bestMove.card.month);
  if (!hasAnyMatch && ai.bombTokens > 0) {
    return playBombToken(current, 'ai');
  }

  return playHandCard(current, 'ai', bestMove.card.id, {
    shake: bestMove.canShake,
  });
}
