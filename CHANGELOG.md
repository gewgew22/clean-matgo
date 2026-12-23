# 변경 이력 (Changelog)

**클린 맞고 (Clean Matgo)**의 주요 개발 단계 및 기능 개선 내역을 기록합니다.

---

## 2026-12-23

### ✨ 획득한 패 크게보기 기능 추가 (`04b3c5a`)
획득한 패가 많아질 때 테이블 미니 슬롯에서 앞쪽 패가 가려져 확인하기 어렵던 UX 문제를 개선했습니다.
- **획득한 패 크게보기 모달 추가 (`src/components/CapturedCardsModal.tsx`)**
  - 획득한 모든 패(광·열끗·띠·피)를 겹침 없이 반응형 그리드로 크게 펼쳐 확인 가능
  - 모달 상단에서 **내 획득 패 ↔ AI 획득 패** 즉시 전환 및 비교 지원
  - 카테고리 필터(`전체`, `광`, `열끗`, `띠`, `피`) 및 현재 달성 족보 배지(고도리, 홍·청·초단, 국진→쌍피 등)·실시간 점수 표시
  - 모달 내 개별 패 탭 시 상세 정보 모달(`CardDetailModal`) 연동
- **테이블 획득 패 영역 개선 (`src/components/GameTableView.tsx`, `src/App.tsx`)**
  - 내 획득 패 / AI 획득 패 상단에 **[크게보기]** 버튼 추가
  - 각 카테고리 슬롯(광·열끗·띠·피) 탭 시 해당 카테고리가 선택된 상태로 크게보기 모달 즉시 오픈
  - 슬롯 내 4장 초과 패 보유 시 우측 하단 `+N` 오버플로 배지 표시
- **Service Worker 캐시 갱신 (`public/sw.js`)**
  - `clean-matgo-v3`로 버전 업하여 PWA 캐시 자동 갱신

---

### 📱 PWA 설치 버튼 미노출 문제 해결 (`3318140`)
Chrome(Android/데스크톱)과 iOS Safari에서 SVG 아이콘만으로는 PWA 설치 조건이 충족되지 않던 문제를 해결했습니다.
- **192×192 / 512×512 PNG 앱 아이콘 생성 (`scripts/generate-pwa-icons.py`, `public/icons/icon-192.png`, `public/icons/icon-512.png`)**
  - Chrome 설치 기준 및 iOS `apple-touch-icon` 표준 충족
- **매니페스트 및 메타 태그 보정 (`public/manifest.json`, `index.html`, `public/sw.js`)**
  - `manifest.json` 아이콘을 PNG(`any` / `maskable` 분리)로 전환하고 `id` 필드 추가 (화면 회전 자유를 위해 `orientation` 미지정 유지)
  - Service Worker 캐시 버전을 `clean-matgo-v2`로 갱신하고 PNG 아이콘 프리캐싱 적용
- **인앱 원클릭 [앱 설치] 버튼 추가 (`src/hooks/usePwaInstall.ts`, `src/App.tsx`)**
  - `beforeinstallprompt` 이벤트 감지 시 상단 헤더에 **[앱 설치]** 버튼 자동 노출

---

### 🚀 초기 구현 및 GitHub Pages 배포 — Phase 1 ~ 5 (`644c624`)
기획서 기반의 1~5단계 전체 기능 구현 및 자동 배포 파이프라인 구축을 완료했습니다.

- **Phase 1: 프로젝트 세팅 & 50장 화투패 데이터 모델링**
  - Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion + Vitest 프로젝트 구성
  - 48장 기본 화투패 + 보너스피 2장(쌍피·삼피, 설정 On/Off) 총 50장 데이터 모델 (`src/types/game.ts`, `src/data/cards.ts`)
  - 라이트/다크 컬러셋(`localStorage` 영구 저장), 고정 헤더/모달 블러, 미니멀 스크롤바, 화면 확대/축소 방지 적용
- **Phase 2: 51개 커스텀 SVG 화투패 & 모바일 세로형 테이블 UI**
  - `scripts/generate-hwatu-svgs.mjs`로 50장 + 뒷면 총 51개 순수 커스텀 SVG 파일 생성 (`public/assets/cards/`)
  - 추후 아트워크 파일만 교체할 수 있는 에셋 추상화 레이어 (`src/assets/cardAssets.ts`, `src/components/HwatuCardView.tsx`)
  - 전통 청록 담요 질감(`.matgo-felt`) 기반 9:16~9:20 세로형 테이블 (`src/components/GameTableView.tsx`) 및 50장 도감 (`src/components/CardEncyclopedia.tsx`)
- **Phase 3: 표준 한국 맞고 코어 엔진 & 단위 테스트 (19/19 통과)**
  - 점수·박 배수 계산기 (`src/engine/scoreCalculator.ts`): 광(비3광 포함), 고도리, 9월 국진 자동/수동 전환, 홍·청·초단, 12월 비띠, 피박·광박·멍텅구리·고박·흔들기/폭탄·나가리 배수
  - 상태 머신 엔진 (`src/engine/matgoEngine.ts`): 바닥 2장 선택, 폭탄·공패·흔들기, 쪽·뻑(3뻑 승리)·따닥·판쓸이·피 뺏기, 총통, 나가리, 초급/중급/고급 AI
  - 단위 테스트 19건 검증 (`cards.test.ts`, `scoreCalculator.test.ts`, `matgoEngine.test.ts`)
- **Phase 4: 타격감 이펙트, 무에셋 사운드, 전적·설정 관리**
  - 교체 가능한 `SoundEngine` 인터페이스 기반 무에셋 Web Audio API 신디사이저 (`src/audio/soundEngine.ts`)
  - 캘리그라피 스타일 SVG 특수 이벤트 배지 (`src/components/EffectOverlay.tsx`), 테이블 흔들림 애니메이션, Android 진동 피드백(iOS 자동 폴백, `src/utils/haptics.ts`)
  - `localStorage` 기반 전적·보유 머니·커스텀 룰 영구 저장 및 설정 모달 (`src/utils/storage.ts`, `src/components/SettingsModal.tsx`), 파산 시 광고 없는 원클릭 100,000원 무료 리필
- **Phase 5: PWA 오프라인 캐싱 & GitHub Pages 자동 배포**
  - Service Worker 오프라인 프리캐싱 (`public/sw.js`, `src/utils/registerSW.ts`)
  - GitHub Actions 자동 테스트·빌드·Pages 배포 워크플로우 (`.github/workflows/deploy.yml`)
