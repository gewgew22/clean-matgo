/**
 * 화투패 에셋 추상화 레이어 (Asset Pack Provider)
 *
 * 추후 순수 커스텀 SVG를 고퀄리티 PNG/WebP/일러스트 에셋으로 교체할 때
 * 게임 로직이나 UI 컴포넌트 수정 없이 이 파일의 경로/확장자 설정만 변경하면 됩니다.
 */

export type CardAssetPackId = 'svg-classic' | 'custom';

export interface CardAssetPack {
  id: CardAssetPackId;
  label: string;
  basePath: string;
  extension: 'svg' | 'png' | 'webp';
}

export const CARD_ASSET_PACKS: Record<CardAssetPackId, CardAssetPack> = {
  'svg-classic': {
    id: 'svg-classic',
    label: '커스텀 SVG (기본)',
    basePath: 'assets/cards',
    extension: 'svg',
  },
  custom: {
    id: 'custom',
    label: '사용자 커스텀 에셋',
    basePath: 'assets/cards-custom',
    extension: 'png',
  },
};

const ACTIVE_PACK_ID: CardAssetPackId = 'svg-classic';

function resolveBaseUrl(): string {
  const base = import.meta.env?.BASE_URL ?? '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function getCardAssetUrl(
  cardId: string,
  packId: CardAssetPackId = ACTIVE_PACK_ID
): string {
  const pack = CARD_ASSET_PACKS[packId];
  return `${resolveBaseUrl()}${pack.basePath}/${cardId}.${pack.extension}`;
}

export function getCardBackAssetUrl(
  packId: CardAssetPackId = ACTIVE_PACK_ID
): string {
  const pack = CARD_ASSET_PACKS[packId];
  return `${resolveBaseUrl()}${pack.basePath}/back.${pack.extension}`;
}
