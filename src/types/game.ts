/**
 * 클린 맞고 (Clean Matgo) 핵심 타입 정의
 * Phase 1~2: 48장 + 보너스피 2장(총 50장) 화투패 데이터 모델 및 게임 상태 아키텍처
 */

/** 화투 월 (1~12월, 0은 보너스피) */
export type HwatuMonth = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** 화투패 기본 분류: 광 / 열끗(끗) / 띠 / 피 / 보너스피 */
export type CardCategory = 'gwang' | 'yeol' | 'tti' | 'pi' | 'bonus';

/** 띠(단) 세부 분류 */
export type RibbonType = 'hongdan' | 'cheongdan' | 'chodan' | 'bi';

/** 특수 속성 태그 (규칙 판정 및 UI 배지용) */
export type CardSpecialTag =
  | 'bi-gwang'   // 12월 비광
  | 'godori'     // 2·4·8월 새 (고도리)
  | 'gukjin'     // 9월 국진 (열끗 ↔ 쌍피 전환 가능)
  | 'hongdan'    // 1·2·3월 홍단
  | 'cheongdan'  // 6·9·10월 청단
  | 'chodan'     // 4·5·7월 초단
  | 'double-pi'  // 11월 오동 쌍피, 12월 비 쌍피, 보너스 쌍피
  | 'triple-pi'  // 보너스 삼피
  | 'bonus-pi';  // 보너스피 (즉시 획득 + 1장 보충)

export interface HwatuCard {
  /** 고유 ID (예: "1-1", "12-4", "bonus-1", "bonus-2") */
  id: string;
  /** 월 (1~12, 보너스피는 0) */
  month: HwatuMonth;
  /** 해당 월 내 순번 (1~4) */
  indexInMonth: 1 | 2 | 3 | 4;
  /** 월 대표 이름 (예: "송학", "매조", "보너스") */
  monthName: string;
  /** 패 개별 이름 (예: "송학 광", "보너스 삼피") */
  name: string;
  /** 기본 분류 */
  category: CardCategory;
  /** 피로 계산될 때의 피 가치 (일반 피: 1, 쌍피/국진: 2, 삼피: 3, 그 외: 0) */
  piValue: 0 | 1 | 2 | 3;
  /** 띠 종류 (category가 'tti'일 때만 존재) */
  ribbonType?: RibbonType;
  /** 12월 비광 여부 */
  isBiGwang?: boolean;
  /** 고도리(2·4·8월 열끗) 여부 */
  isGodori?: boolean;
  /** 9월 국진(열끗/쌍피 선택 가능) 여부 */
  isGukjin?: boolean;
  /** 쌍피 여부 (11월 오동 쌍피, 12월 비 쌍피, 보너스 쌍피) */
  isDoublePi?: boolean;
  /** 보너스피 여부 */
  isBonus?: boolean;
  /** 특수 속성 태그 목록 */
  tags: CardSpecialTag[];
  /** 화투패 설명 */
  description: string;
}

/** 게임 상태 머신 단계 (표준 한국 맞고 분기 포함) */
export type GamePhase =
  | 'IDLE'
  | 'INIT'
  | 'PLAYER_TURN'
  | 'SELECT_FLOOR_CARD' // 바닥에 같은 월 2장 매칭 시 선택
  | 'GUKJIN_DECISION'   // 9월 국진 열끗/쌍피 수동 선택
  | 'GO_STOP_DECISION'  // 7점 이상 + 이전 고 대비 점수 상승 시 선택
  | 'AI_TURN'
  | 'RESULT';

/** AI 난이도 */
export type AIDifficulty = 'beginner' | 'intermediate' | 'advanced';

/** 플레이어가 획득한 패 분류 구조 */
export interface CapturedCards {
  gwang: HwatuCard[];
  yeol: HwatuCard[];
  tti: HwatuCard[];
  pi: HwatuCard[];
}

/** 맞고 커스텀 룰 설정 */
export interface RuleSettings {
  /** 보너스피 2장(쌍피+삼피, 총 50장) 사용 여부 */
  useBonusCards: boolean;
  /** 3뻑 즉시 승리 적용 여부 */
  threePpeokWin: boolean;
  /** 총통 즉시 승리 적용 여부 */
  chongtongWin: boolean;
  /** 나가리 시 다음 판 2배 적용 여부 */
  nagariDouble: boolean;
  /** 9월 국진 쌍피 자동 전환 여부 (false면 수동 선택) */
  autoGukjinToPi: boolean;
  /** 낼 수 있는 패 하이라이트(힌트) 표시 여부 */
  showMatchHint: boolean;
  /** 사운드 활성화 */
  soundEnabled: boolean;
  /** 진동 피드백 활성화 (iOS는 자동 화면 흔들림 폴백) */
  vibrationEnabled: boolean;
  /** AI 난이도 */
  aiDifficulty: AIDifficulty;
  /** 점당 판돈 (기본 1,000원) */
  pointValue: number;
  /** 초기 보유 머니 (기본 100,000원) */
  initialMoney: number;
}

export const DEFAULT_RULE_SETTINGS: RuleSettings = {
  useBonusCards: true,
  threePpeokWin: true,
  chongtongWin: true,
  nagariDouble: true,
  autoGukjinToPi: true,
  showMatchHint: true,
  soundEnabled: true,
  vibrationEnabled: true,
  aiDifficulty: 'intermediate',
  pointValue: 1000,
  initialMoney: 100000,
};
