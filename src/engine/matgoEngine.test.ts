import { describe, expect, it } from 'vitest';
import { HWATU_CARD_MAP } from '../data/cards';
import { DEFAULT_RULE_SETTINGS, type HwatuCard } from '../types/game';
import {
  canBombMonth,
  createEmptyCaptured,
  decideGoStop,
  playBombToken,
  playBonusCard,
  playHandCard,
  selectFloorCard,
  type MatgoGameState,
} from './matgoEngine';

function pick(...ids: string[]): HwatuCard[] {
  return ids.map((id) => {
    const card = HWATU_CARD_MAP.get(id);
    if (!card) throw new Error(`Unknown card id: ${id}`);
    return card;
  });
}

function createTestState(overrides: Partial<MatgoGameState> = {}): MatgoGameState {
  return {
    phase: 'PLAYER_TURN',
    turn: 'player',
    floor: [],
    deck: [],
    players: {
      player: {
        hand: [],
        captured: createEmptyCaptured(),
        goCount: 0,
        lastGoScore: 0,
        ppeokCount: 0,
        shakeCount: 0,
        bombTokens: 0,
        gukjinAsPi: true,
        gukjinDecided: false,
        money: 100000,
      },
      ai: {
        hand: pick('10-3', '10-4'),
        captured: {
          gwang: [],
          yeol: [],
          tti: [],
          pi: pick('7-3', '7-4', '11-2'), // 일반 피 2장 + 쌍피 1장
        },
        goCount: 0,
        lastGoScore: 0,
        ppeokCount: 0,
        shakeCount: 0,
        bombTokens: 0,
        gukjinAsPi: true,
        gukjinDecided: false,
        money: 100000,
      },
    },
    pendingChoice: null,
    lastEvents: [],
    lastFlippedCard: null,
    nagariMultiplier: 1,
    settings: { ...DEFAULT_RULE_SETTINGS },
    result: null,
    turnNumber: 1,
    ...overrides,
  };
}

describe('matgoEngine - 핵심 특수 룰 엣지 케이스 검증', () => {
  it('폭탄: 손패 3장 + 바닥 1장을 한 번에 먹고 공패 2회 생성 + 상대 일반 피 1장을 뺏어야 한다', () => {
    const state = createTestState({
      floor: pick('1-4', '5-3'),
      deck: pick('6-3', '8-3'),
    });
    state.players.player.hand = pick('1-1', '1-2', '1-3', '9-3');

    expect(canBombMonth(state.players.player.hand, state.floor, 1)).toBe(true);

    const next = playHandCard(state, 'player', '1-1', { bomb: true });
    expect(next.players.player.hand.map((c) => c.id)).toEqual(['9-3']);
    expect(next.players.player.bombTokens).toBe(2);
    expect(next.players.player.shakeCount).toBe(1);
    // 1월 4장 획득 + 상대 일반 피 1장 뺏음
    expect(next.players.player.captured.gwang.map((c) => c.id)).toEqual(['1-1']);
    expect(next.players.player.captured.tti.map((c) => c.id)).toEqual(['1-2']);
    expect(next.players.player.captured.pi.map((c) => c.id)).toEqual([
      '1-3',
      '1-4',
      '7-3',
    ]);
    expect(next.lastEvents.some((e) => e.type === 'BOMB')).toBe(true);

    // 공패 사용 테스트
    const playerTurnAgain: MatgoGameState = {
      ...next,
      turn: 'player',
      phase: 'PLAYER_TURN',
    };
    const afterToken = playBombToken(playerTurnAgain, 'player');
    expect(afterToken.players.player.bombTokens).toBe(1);
    expect(afterToken.players.player.hand.map((c) => c.id)).toEqual(['9-3']);
  });

  it('쪽: 바닥에 짝이 없어 내려놓은 패와 더미 패가 같은 월이면 2장 획득 + 상대 피 1장을 뺏어야 한다', () => {
    const state = createTestState({
      floor: pick('5-3', '6-3'),
      deck: pick('2-2'),
    });
    state.players.player.hand = pick('2-1', '9-3');

    const next = playHandCard(state, 'player', '2-1');
    expect(next.lastEvents.some((e) => e.type === 'JJOK')).toBe(true);
    expect(next.players.player.captured.yeol.map((c) => c.id)).toEqual(['2-1']);
    expect(next.players.player.captured.tti.map((c) => c.id)).toEqual(['2-2']);
    expect(next.players.player.captured.pi.map((c) => c.id)).toEqual(['7-3']);
  });

  it('뻑 & 3뻑 즉시 승리: 손패 1매칭 후 더미에서 같은 월이 나오면 바닥에 3장이 남고 3뻑 시 즉시 승리해야 한다', () => {
    const state = createTestState({
      floor: pick('3-2', '5-3'),
      deck: pick('3-3'),
    });
    state.players.player.hand = pick('3-1', '9-3');
    state.players.player.ppeokCount = 2; // 이미 2뻑 상태

    const next = playHandCard(state, 'player', '3-1');
    expect(next.players.player.ppeokCount).toBe(3);
    expect(next.floor.filter((c) => c.month === 3)).toHaveLength(3);
    expect(next.phase).toBe('RESULT');
    expect(next.result?.winner).toBe('player');
    expect(next.result?.reason).toBe('THREE_PPEOK');
    expect(next.result?.fixedScore).toBe(7);
  });

  it('바닥 2장 선택 후 더미에서 같은 월(4번째 패)이 나오면 따닥으로 4장 모두 획득 + 피 1장을 뺏어야 한다', () => {
    const state = createTestState({
      floor: pick('4-1', '4-2', '6-3'),
      deck: pick('4-4'),
    });
    state.players.player.hand = pick('4-3', '9-3');

    // 1) 손패 제출 → 바닥 2장 선택 대기
    const waiting = playHandCard(state, 'player', '4-3');
    expect(waiting.phase).toBe('SELECT_FLOOR_CARD');
    expect(waiting.pendingChoice?.options.map((c) => c.id)).toEqual(['4-1', '4-2']);

    // 2) 4-1 선택 → 더미에서 4-4 오픈 → 따닥!
    const resolved = selectFloorCard(waiting, '4-1');
    expect(resolved.lastEvents.some((e) => e.type === 'TTADAK')).toBe(true);
    expect(resolved.floor.filter((c) => c.month === 4)).toHaveLength(0);
    expect(resolved.players.player.captured.yeol.map((c) => c.id)).toEqual(['4-1']);
    expect(resolved.players.player.captured.tti.map((c) => c.id)).toEqual(['4-2']);
    expect(resolved.players.player.captured.pi.map((c) => c.id)).toEqual([
      '4-3',
      '4-4',
      '7-3',
    ]);
  });

  it('판쓸이: 턴 종료 시 바닥이 0장이 되면 상대 피 1장을 추가로 뺏어야 한다', () => {
    const state = createTestState({
      floor: pick('2-2', '3-2'),
      deck: pick('3-1'),
    });
    state.players.player.hand = pick('2-1', '9-3');

    const next = playHandCard(state, 'player', '2-1');
    expect(next.floor).toHaveLength(0);
    expect(next.lastEvents.some((e) => e.type === 'PANSSEURI')).toBe(true);
    expect(next.players.player.captured.pi.map((c) => c.id)).toEqual(['7-3']);
  });

  it('보너스피: 손패에서 보너스피를 내면 즉시 피에 적재되고 더미에서 1장 보충하며 턴이 유지되어야 한다', () => {
    const state = createTestState({
      floor: pick('5-3'),
      deck: pick('8-1', '9-3'),
    });
    state.players.player.hand = pick('bonus-2', '1-3');

    const next = playBonusCard(state, 'player', 'bonus-2');
    expect(next.turn).toBe('player');
    expect(next.phase).toBe('PLAYER_TURN');
    expect(next.players.player.captured.pi.map((c) => c.id)).toEqual(['bonus-2']);
    expect(next.players.player.hand.map((c) => c.id)).toEqual(['1-3', '8-1']);
  });

  it('고박: 상대가 1고 한 상태에서 내가 7점 이상 달성 후 스톱하면 고박 ×2배가 적용되어야 한다', () => {
    const state = createTestState({
      floor: pick('8-1', '5-3'),
      deck: pick('6-3'),
    });
    state.players.player.hand = pick('8-3', '9-3');
    // 이미 1-1, 3-1 광 2장 + 고도리 3장(5점) 보유 → 8-1 먹으면 3광(3점)+고도리(5점)=8점!
    state.players.player.captured = {
      gwang: pick('1-1', '3-1'),
      yeol: pick('2-1', '4-1', '8-2'),
      tti: [],
      pi: [],
    };
    state.players.ai.goCount = 1; // AI가 1고 한 상태!

    const waitingGoStop = playHandCard(state, 'player', '8-3');
    expect(waitingGoStop.phase).toBe('GO_STOP_DECISION');

    const stopped = decideGoStop(waitingGoStop, 'stop');
    expect(stopped.phase).toBe('RESULT');
    expect(stopped.result?.winner).toBe('player');
    expect(
      stopped.result?.settlement?.multipliers.some((m) => m.key === 'gobak')
    ).toBe(true);
  });
});
