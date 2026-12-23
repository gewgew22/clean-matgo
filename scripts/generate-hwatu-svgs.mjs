import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public/assets/cards');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 공통 프레임 래퍼 (200x300, 2:3 비율)
function wrapCard({
  bg = '#FFFDF5',
  border = '#B91C1C',
  monthLabel = '',
  badge = '',
  content = '',
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="200" height="300">
  <defs>
    <linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${bg}"/>
    </linearGradient>
    <clipPath id="innerClip">
      <rect x="12" y="12" width="176" height="276" rx="10" ry="10"/>
    </clipPath>
  </defs>
  <!-- 외곽 화투 붉은 프레임 -->
  <rect x="2" y="2" width="196" height="296" rx="16" ry="16" fill="${border}" stroke="#7F1D1D" stroke-width="3"/>
  <!-- 내부 한지 영역 -->
  <rect x="12" y="12" width="176" height="276" rx="10" ry="10" fill="url(#paperGrad)"/>
  <g clip-path="url(#innerClip)">
    ${content}
  </g>
  <!-- 내부 테두리 라인 -->
  <rect x="12" y="12" width="176" height="276" rx="10" ry="10" fill="none" stroke="#1E293B" stroke-opacity="0.16" stroke-width="1.5"/>
  ${monthLabel}
  ${badge}
</svg>
`;
}

function monthStamp(month) {
  return `
  <g transform="translate(22, 22)">
    <rect x="0" y="0" width="32" height="32" rx="8" fill="#0F172A" fill-opacity="0.78"/>
    <text x="16" y="22" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="800" fill="#FFFDF5">${month}</text>
  </g>`;
}

function gwangStamp(isBi = false) {
  return `
  <g transform="translate(160, 38)">
    <circle cx="0" cy="0" r="20" fill="${isBi ? '#0284C7' : '#DC2626'}" stroke="#FDE047" stroke-width="3"/>
    <text x="0" y="7" text-anchor="middle" font-family="serif" font-size="20" font-weight="900" fill="#FEF08A">光</text>
  </g>`;
}

function specialStamp(text, bg = '#0F172A', fg = '#FEF08A') {
  return `
  <g transform="translate(154, 266)">
    <rect x="-28" y="-14" width="56" height="26" rx="13" fill="${bg}" stroke="#FFFFFF" stroke-width="2"/>
    <text x="0" y="4" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="${fg}">${text}</text>
  </g>`;
}

function ribbonArtwork(type) {
  const isBlue = type === 'cheongdan';
  const fill = isBlue ? '#1D4ED8' : '#DC2626';
  const stroke = isBlue ? '#1E3A8A' : '#991B1B';
  const hasText = type === 'hongdan' || type === 'cheongdan';
  const label = type === 'hongdan' ? '홍단' : type === 'cheongdan' ? '청단' : '';
  return `
  <g transform="translate(100, 152) rotate(-14)">
    <path d="M-24,-78 Q0,-68 24,-78 L24,72 Q0,84 -24,72 Z" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
    <path d="M-17,-68 Q0,-60 17,-68 L17,64 Q0,74 -17,64 Z" fill="none" stroke="#FEF08A" stroke-opacity="0.7" stroke-width="1.5"/>
    ${
      hasText
        ? `<text x="0" y="-12" text-anchor="middle" font-family="serif" font-size="18" font-weight="800" fill="#FFFBEB">${label[0]}</text>
           <text x="0" y="22" text-anchor="middle" font-family="serif" font-size="18" font-weight="800" fill="#FFFBEB">${label[1]}</text>`
        : `<line x1="0" y1="-44" x2="0" y2="44" stroke="#FEF08A" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="6 6"/>`
    }
  </g>`;
}

// 1월: 송학 (소나무 + 학)
function pineBase(variant) {
  const shift = variant === 4 ? 'translate(20, 10) scale(-1,1) translate(-200,0)' : '';
  return `
  <g transform="${shift}">
    <path d="M12,288 L55,210 L110,235 L188,185 L188,288 Z" fill="#14532D" fill-opacity="0.22"/>
    <path d="M40,288 C55,230 70,190 95,145" stroke="#451A03" stroke-width="14" stroke-linecap="round" fill="none"/>
    <path d="M88,165 C115,150 140,145 168,150" stroke="#451A03" stroke-width="8" stroke-linecap="round" fill="none"/>
    <!-- 소나무 잎 뭉치 -->
    <g fill="#15803D" stroke="#052E16" stroke-width="2">
      <ellipse cx="95" cy="128" rx="44" ry="20"/>
      <ellipse cx="145" cy="145" rx="34" ry="16"/>
      <ellipse cx="62" cy="168" rx="36" ry="16"/>
    </g>
    <g fill="#22C55E" fill-opacity="0.55">
      <ellipse cx="92" cy="122" rx="30" ry="10"/>
      <ellipse cx="142" cy="140" rx="22" ry="8"/>
    </g>
  </g>`;
}

function craneArt() {
  return `
  <circle cx="136" cy="78" r="34" fill="#DC2626"/>
  <circle cx="136" cy="78" r="28" fill="#EF4444"/>
  <!-- 학 -->
  <g transform="translate(88, 226)">
    <ellipse cx="10" cy="0" rx="34" ry="18" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>
    <path d="M-24,4 L-40,16 L-12,12 Z" fill="#1E293B"/>
    <path d="M36,-6 C46,-26 42,-44 30,-48" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M36,-6 C46,-26 42,-44 30,-48" stroke="#1E293B" stroke-width="2" stroke-linecap="round" fill="none"/>
    <circle cx="28" cy="-48" r="7" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
    <circle cx="28" cy="-52" r="3" fill="#DC2626"/>
    <polygon points="21,-48 6,-44 21,-42" fill="#F59E0B"/>
    <line x1="2" y1="16" x2="-4" y2="54" stroke="#1E293B" stroke-width="3"/>
    <line x1="16" y1="16" x2="22" y2="54" stroke="#1E293B" stroke-width="3"/>
  </g>`;
}

// 2월: 매조 (매화 + 꾀꼬리)
function plumBase(variant) {
  const mirror = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${mirror}">
    <path d="M12,265 C65,220 95,180 182,120" stroke="#451A03" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M88,200 C115,212 145,225 178,215" stroke="#451A03" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${[
      [62, 224, 15],
      [115, 168, 17],
      [158, 134, 14],
      [148, 214, 15],
      [82, 172, 12],
    ]
      .map(
        ([cx, cy, r]) => `
      <g transform="translate(${cx},${cy})">
        <circle cx="0" cy="${-r * 0.55}" r="${r * 0.52}" fill="#FB7185"/>
        <circle cx="${r * 0.52}" cy="${-r * 0.16}" r="${r * 0.52}" fill="#F43F5E"/>
        <circle cx="${r * 0.32}" cy="${r * 0.45}" r="${r * 0.52}" fill="#FB7185"/>
        <circle cx="${-r * 0.32}" cy="${r * 0.45}" r="${r * 0.52}" fill="#F43F5E"/>
        <circle cx="${-r * 0.52}" cy="${-r * 0.16}" r="${r * 0.52}" fill="#FB7185"/>
        <circle cx="0" cy="0" r="${r * 0.28}" fill="#FDE047"/>
      </g>`
      )
      .join('')}
  </g>`;
}

function birdArt(color = '#16A34A', wing = '#FACC15', x = 96, y = 104) {
  return `
  <g transform="translate(${x},${y})">
    <ellipse cx="0" cy="0" rx="28" ry="17" fill="${color}" stroke="#1E293B" stroke-width="2.5"/>
    <path d="M-8,-6 Q10,-2 22,8 Q2,12 -14,6 Z" fill="${wing}"/>
    <polygon points="-24,2 -46,16 -22,12" fill="#1E293B"/>
    <circle cx="24" cy="-12" r="13" fill="${color}" stroke="#1E293B" stroke-width="2.5"/>
    <circle cx="28" cy="-14" r="2.5" fill="#0F172A"/>
    <polygon points="36,-13 50,-9 36,-6" fill="#F59E0B"/>
  </g>`;
}

// 3월: 벚꽃 + 만막
function cherryBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M12,60 C72,95 110,108 188,82" stroke="#57534E" stroke-width="9" fill="none"/>
    ${[
      [56, 86, 20],
      [108, 96, 22],
      [152, 82, 18],
      [78, 134, 17],
      [134, 132, 16],
    ]
      .map(
        ([cx, cy, r]) => `
      <g transform="translate(${cx},${cy})">
        <circle cx="0" cy="${-r * 0.55}" r="${r * 0.52}" fill="#FBCFE8" stroke="#EC4899" stroke-width="1.5"/>
        <circle cx="${r * 0.52}" cy="${-r * 0.16}" r="${r * 0.52}" fill="#F9A8D4" stroke="#EC4899" stroke-width="1.5"/>
        <circle cx="${r * 0.32}" cy="${r * 0.45}" r="${r * 0.52}" fill="#FBCFE8" stroke="#EC4899" stroke-width="1.5"/>
        <circle cx="${-r * 0.32}" cy="${r * 0.45}" r="${r * 0.52}" fill="#F9A8D4" stroke="#EC4899" stroke-width="1.5"/>
        <circle cx="${-r * 0.52}" cy="${-r * 0.16}" r="${r * 0.52}" fill="#FBCFE8" stroke="#EC4899" stroke-width="1.5"/>
        <circle cx="0" cy="0" r="${r * 0.25}" fill="#BE185D"/>
      </g>`
      )
      .join('')}
  </g>`;
}

function curtainArt() {
  return `
  <g transform="translate(0, 175)">
    <rect x="12" y="0" width="176" height="113" fill="#FEF3C7"/>
    <rect x="12" y="0" width="176" height="24" fill="#DC2626"/>
    <rect x="12" y="24" width="176" height="20" fill="#1D4ED8"/>
    <path d="M12,44 Q56,74 100,44 Q144,74 188,44 L188,113 L12,113 Z" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
    <circle cx="56" cy="78" r="10" fill="#DC2626" fill-opacity="0.8"/>
    <circle cx="144" cy="78" r="10" fill="#DC2626" fill-opacity="0.8"/>
  </g>`;
}

// 4월: 흑싸리 (등나무)
function wisteriaBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M12,24 C80,32 135,28 188,42" stroke="#1E293B" stroke-width="8" fill="none"/>
    ${[50, 96, 142]
      .map(
        (x, idx) => `
      <g transform="translate(${x}, ${44 + idx * 8})">
        <line x1="0" y1="0" x2="0" y2="170" stroke="#334155" stroke-width="3"/>
        ${[16, 42, 68, 94, 120, 146]
          .map(
            (y, j) => `
          <ellipse cx="-10" cy="${y}" rx="10" ry="6" fill="${j % 2 === 0 ? '#1E293B' : '#475569'}" transform="rotate(-20 -10 ${y})"/>
          <ellipse cx="10" cy="${y + 8}" rx="10" ry="6" fill="${j % 2 === 0 ? '#334155' : '#0F172A'}" transform="rotate(20 10 ${y + 8})"/>`
          )
          .join('')}
      </g>`
      )
      .join('')}
  </g>`;
}

// 5월: 난초 (창포 + 팔교)
function irisBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M40,288 Q52,180 78,108" stroke="#15803D" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M96,288 Q92,190 108,118" stroke="#16A34A" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M150,288 Q142,190 124,132" stroke="#15803D" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${[
      [78, 102],
      [112, 114],
      [130, 134],
    ]
      .map(
        ([x, y]) => `
      <g transform="translate(${x},${y})">
        <ellipse cx="0" cy="-12" rx="11" ry="18" fill="#7C3AED"/>
        <ellipse cx="-12" cy="4" rx="12" ry="9" fill="#6D28D9" transform="rotate(-24 -12 4)"/>
        <ellipse cx="12" cy="4" rx="12" ry="9" fill="#8B5CF6" transform="rotate(24 12 4)"/>
        <circle cx="0" cy="0" r="5" fill="#FDE047"/>
      </g>`
      )
      .join('')}
  </g>`;
}

function bridgeArt() {
  return `
  <g>
    <rect x="12" y="218" width="176" height="70" fill="#0EA5E9" fill-opacity="0.25"/>
    <polygon points="12,240 125,200 188,216 188,244 125,228 12,268" fill="#92400E" stroke="#451A03" stroke-width="2.5"/>
    <line x1="60" y1="224" x2="60" y2="278" stroke="#451A03" stroke-width="6"/>
    <line x1="130" y1="205" x2="130" y2="274" stroke="#451A03" stroke-width="6"/>
  </g>`;
}

// 6월: 목단 (모란 + 나비)
function peonyBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M40,288 Q75,230 100,196" stroke="#166534" stroke-width="8" fill="none"/>
    <ellipse cx="58" cy="240" rx="28" ry="14" fill="#15803D" transform="rotate(-28 58 240)"/>
    <ellipse cx="142" cy="244" rx="28" ry="14" fill="#16A34A" transform="rotate(24 142 244)"/>
    <!-- 모란 꽃 -->
    <g transform="translate(102, 186)">
      <circle cx="-20" cy="-6" r="24" fill="#DB2777"/>
      <circle cx="20" cy="-6" r="24" fill="#BE185D"/>
      <circle cx="0" cy="-22" r="24" fill="#EC4899"/>
      <circle cx="-12" cy="14" r="22" fill="#F43F5E"/>
      <circle cx="12" cy="14" r="22" fill="#E11D48"/>
      <circle cx="0" cy="0" r="14" fill="#FDE047"/>
    </g>
  </g>`;
}

function butterflyArt() {
  return `
  <g transform="translate(104, 88) rotate(-12)">
    <ellipse cx="-22" cy="-10" rx="22" ry="16" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
    <ellipse cx="22" cy="-10" rx="22" ry="16" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
    <ellipse cx="-16" cy="12" rx="15" ry="11" fill="#FBBF24" stroke="#78350F" stroke-width="2"/>
    <ellipse cx="16" cy="12" rx="15" ry="11" fill="#FBBF24" stroke="#78350F" stroke-width="2"/>
    <rect x="-4" y="-18" width="8" height="36" rx="4" fill="#1E293B"/>
  </g>`;
}

// 7월: 홍싸리 (싸리 + 멧돼지)
function cloverBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M16,288 C55,210 100,150 175,90" stroke="#7F1D1D" stroke-width="7" fill="none"/>
    <path d="M180,288 C140,210 95,160 32,102" stroke="#991B1B" stroke-width="6" fill="none"/>
    ${[
      [48, 126],
      [82, 152],
      [126, 134],
      [154, 108],
      [66, 204],
      [134, 212],
    ]
      .map(
        ([x, y]) => `
      <g transform="translate(${x},${y})">
        <ellipse cx="-10" cy="0" rx="11" ry="6" fill="#DC2626"/>
        <ellipse cx="10" cy="0" rx="11" ry="6" fill="#EF4444"/>
        <ellipse cx="0" cy="-9" rx="8" ry="10" fill="#B91C1C"/>
      </g>`
      )
      .join('')}
  </g>`;
}

function boarArt() {
  return `
  <g transform="translate(102, 224)">
    <ellipse cx="0" cy="0" rx="46" ry="26" fill="#78350F" stroke="#451A03" stroke-width="2.5"/>
    <circle cx="42" cy="2" r="18" fill="#78350F" stroke="#451A03" stroke-width="2.5"/>
    <ellipse cx="56" cy="6" rx="9" ry="7" fill="#D97706"/>
    <path d="M46,12 Q56,18 62,8" stroke="#FFFBEB" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="-4" r="2.8" fill="#0F172A"/>
    <rect x="-32" y="20" width="9" height="22" rx="3" fill="#451A03"/>
    <rect x="18" y="20" width="9" height="22" rx="3" fill="#451A03"/>
  </g>`;
}

// 8월: 공산 (억새 언덕 + 보름달 + 기러기)
function hillBase(isNight = false) {
  return `
  ${isNight ? '<rect x="12" y="12" width="176" height="170" fill="#B91C1C" fill-opacity="0.88"/>' : ''}
  <path d="M12,288 Q100,136 188,288 Z" fill="#0F172A"/>
  <path d="M12,288 Q100,168 188,288 Z" fill="#1E293B"/>`;
}

function moonArt() {
  return `
  <circle cx="100" cy="96" r="46" fill="#FFFBEB" stroke="#FEF08A" stroke-width="4"/>`;
}

function geeseArt() {
  return [
    [64, 72],
    [108, 96],
    [146, 70],
  ]
    .map(
      ([x, y]) => `
    <path d="M${x - 18},${y + 6} Q${x - 6},${y - 10} ${x},${y} Q${x + 6},${y - 10} ${x + 18},${y + 6}" stroke="#0F172A" stroke-width="5" stroke-linecap="round" fill="none"/>`
    )
    .join('');
}

// 9월: 국진 (국화 + 술잔)
function mumBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M42,288 L88,186" stroke="#166534" stroke-width="8"/>
    <path d="M156,288 L118,200" stroke="#166534" stroke-width="8"/>
    ${[
      [78, 178, '#EAB308', '#FEF08A'],
      [126, 206, '#DC2626', '#FCA5A5'],
    ]
      .map(
        ([x, y, c1, c2]) => `
      <g transform="translate(${x},${y})">
        ${Array.from({ length: 12 })
          .map(
            (_, i) =>
              `<ellipse cx="0" cy="-18" rx="6" ry="14" fill="${i % 2 === 0 ? c1 : c2}" transform="rotate(${i * 30})"/>`
          )
          .join('')}
        <circle cx="0" cy="0" r="9" fill="#92400E"/>
      </g>`
      )
      .join('')}
  </g>`;
}

function cupArt() {
  return `
  <g transform="translate(100, 96)">
    <path d="M-38,-14 Q-38,24 0,24 Q38,24 38,-14 Z" fill="#DC2626" stroke="#FDE047" stroke-width="3"/>
    <ellipse cx="0" cy="-14" rx="38" ry="10" fill="#FDE047" stroke="#B45309" stroke-width="2"/>
    <rect x="-14" y="24" width="28" height="10" rx="3" fill="#991B1B"/>
    <text x="0" y="14" text-anchor="middle" font-family="serif" font-size="22" font-weight="900" fill="#FEF08A">壽</text>
  </g>`;
}

// 10월: 단풍 + 사슴
function mapleBase(variant) {
  const shift = variant === 4 ? 'translate(200,0) scale(-1,1)' : '';
  return `
  <g transform="${shift}">
    <path d="M12,48 C78,84 128,88 188,62" stroke="#7C2D12" stroke-width="8" fill="none"/>
    ${[
      [56, 86, '#EA580C'],
      [108, 92, '#DC2626'],
      [152, 82, '#F97316'],
      [78, 146, '#DC2626'],
      [136, 144, '#EA580C'],
    ]
      .map(
        ([x, y, c]) => `
      <g transform="translate(${x},${y})">
        <polygon points="0,-24 6,-6 24,-10 10,4 18,20 0,10 -18,20 -10,4 -24,-10 -6,-6" fill="${c}" stroke="#7C2D12" stroke-width="1.5"/>
      </g>`
      )
      .join('')}
  </g>`;
}

function deerArt() {
  return `
  <g transform="translate(102, 224)">
    <ellipse cx="0" cy="0" rx="38" ry="20" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>
    <circle cx="-12" cy="-4" r="4" fill="#FEF3C7"/>
    <circle cx="4" cy="4" r="4" fill="#FEF3C7"/>
    <circle cx="14" cy="-6" r="3.5" fill="#FEF3C7"/>
    <path d="M28,-8 L38,-38" stroke="#D97706" stroke-width="12" stroke-linecap="round"/>
    <circle cx="40" cy="-42" r="12" fill="#D97706" stroke="#78350F" stroke-width="2"/>
    <path d="M36,-54 L28,-70 M36,-54 L42,-68 M44,-54 L52,-70" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
    <line x1="-22" y1="18" x2="-26" y2="54" stroke="#78350F" stroke-width="5"/>
    <line x1="20" y1="18" x2="24" y2="54" stroke="#78350F" stroke-width="5"/>
  </g>`;
}

// 11월: 오동 + 봉황 + 쌍피
function paulowniaBase(isDoublePi = false) {
  const leafColor = isDoublePi ? '#EAB308' : '#1E293B';
  return `
  <g>
    <path d="M100,288 L100,152" stroke="#0F172A" stroke-width="8"/>
    <ellipse cx="64" cy="212" rx="34" ry="24" fill="${leafColor}" stroke="#0F172A" stroke-width="2" transform="rotate(-18 64 212)"/>
    <ellipse cx="136" cy="212" rx="34" ry="24" fill="${isDoublePi ? '#DC2626' : '#334155'}" stroke="#0F172A" stroke-width="2" transform="rotate(18 136 212)"/>
    <ellipse cx="100" cy="176" rx="36" ry="24" fill="${leafColor}" stroke="#0F172A" stroke-width="2"/>
    ${[74, 100, 126]
      .map(
        (x) => `
      <circle cx="${x}" cy="134" r="9" fill="#6366F1"/>
      <circle cx="${x}" cy="116" r="7" fill="#818CF8"/>`
      )
      .join('')}
  </g>`;
}

function phoenixArt() {
  return `
  <g transform="translate(100, 82)">
    <path d="M-56,10 Q-28,-32 0,-12 Q28,-32 56,10 Q28,16 0,6 Q-28,16 -56,10 Z" fill="#DC2626" stroke="#FDE047" stroke-width="2.5"/>
    <circle cx="0" cy="-10" r="12" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
    <polygon points="0,-24 -6,-34 6,-34" fill="#FDE047"/>
  </g>`;
}

// 12월: 비 (버드나무 + 비광 + 제비 + 쌍피)
function rainBase(dark = false) {
  return `
  ${dark ? '<rect x="12" y="12" width="176" height="276" fill="#1E293B"/>' : '<rect x="12" y="12" width="176" height="276" fill="#E0F2FE"/>'}
  <g stroke="${dark ? '#38BDF8' : '#0284C7'}" stroke-opacity="0.45" stroke-width="2">
    ${[34, 60, 86, 112, 138, 164]
      .map(
        (x) =>
          `<line x1="${x}" y1="20" x2="${x - 14}" y2="280" stroke-dasharray="14 10"/>`
      )
      .join('')}
  </g>
  <path d="M12,30 C76,46 120,44 188,26" stroke="#15803D" stroke-width="8" fill="none"/>
  <path d="M46,38 Q38,110 44,170 M154,34 Q162,106 154,168" stroke="#16A34A" stroke-width="4" fill="none"/>`;
}

function umbrellaManArt() {
  return `
  <g transform="translate(100, 178)">
    <!-- 우산 -->
    <path d="M-54,0 Q0,-48 54,0 Z" fill="#DC2626" stroke="#FEF08A" stroke-width="2.5"/>
    <line x1="0" y1="-22" x2="0" y2="54" stroke="#FDE047" stroke-width="4"/>
    <!-- 선비 실루엣 -->
    <circle cx="0" cy="24" r="14" fill="#FDE68A" stroke="#1E293B" stroke-width="2"/>
    <path d="M-24,92 L-16,40 L16,40 L24,92 Z" fill="#1D4ED8" stroke="#0F172A" stroke-width="2"/>
  </g>`;
}

function lightningArt() {
  return `
  <polygon points="114,48 76,144 108,144 84,244 134,126 102,126" fill="#FACC15" stroke="#EA580C" stroke-width="4"/>`;
}

// 48장 + 보너스피 2장 + 뒷면 생성 매핑
const cards = [
  // 1월
  { id: '1-1', month: 1, content: pineBase(1) + craneArt(), badge: gwangStamp(false) },
  { id: '1-2', month: 1, content: pineBase(2) + ribbonArtwork('hongdan') },
  { id: '1-3', month: 1, content: pineBase(3) },
  { id: '1-4', month: 1, content: pineBase(4) },
  // 2월
  { id: '2-1', month: 2, content: plumBase(1) + birdArt('#16A34A', '#FDE047', 96, 98), badge: specialStamp('고도리', '#0D9488', '#FFFFFF') },
  { id: '2-2', month: 2, content: plumBase(2) + ribbonArtwork('hongdan') },
  { id: '2-3', month: 2, content: plumBase(3) },
  { id: '2-4', month: 2, content: plumBase(4) },
  // 3월
  { id: '3-1', month: 3, content: cherryBase(1) + curtainArt(), badge: gwangStamp(false) },
  { id: '3-2', month: 3, content: cherryBase(2) + ribbonArtwork('hongdan') },
  { id: '3-3', month: 3, content: cherryBase(3) },
  { id: '3-4', month: 3, content: cherryBase(4) },
  // 4월
  { id: '4-1', month: 4, content: wisteriaBase(1) + birdArt('#334155', '#38BDF8', 100, 128), badge: specialStamp('고도리', '#0D9488', '#FFFFFF') },
  { id: '4-2', month: 4, content: wisteriaBase(2) + ribbonArtwork('chodan') },
  { id: '4-3', month: 4, content: wisteriaBase(3) },
  { id: '4-4', month: 4, content: wisteriaBase(4) },
  // 5월
  { id: '5-1', month: 5, content: irisBase(1) + bridgeArt() },
  { id: '5-2', month: 5, content: irisBase(2) + ribbonArtwork('chodan') },
  { id: '5-3', month: 5, content: irisBase(3) },
  { id: '5-4', month: 5, content: irisBase(4) },
  // 6월
  { id: '6-1', month: 6, content: peonyBase(1) + butterflyArt() },
  { id: '6-2', month: 6, content: peonyBase(2) + ribbonArtwork('cheongdan') },
  { id: '6-3', month: 6, content: peonyBase(3) },
  { id: '6-4', month: 6, content: peonyBase(4) },
  // 7월
  { id: '7-1', month: 7, content: cloverBase(1) + boarArt() },
  { id: '7-2', month: 7, content: cloverBase(2) + ribbonArtwork('chodan') },
  { id: '7-3', month: 7, content: cloverBase(3) },
  { id: '7-4', month: 7, content: cloverBase(4) },
  // 8월
  { id: '8-1', month: 8, content: hillBase(true) + moonArt(), badge: gwangStamp(false) },
  { id: '8-2', month: 8, content: hillBase(false) + geeseArt(), badge: specialStamp('고도리', '#0D9488', '#FFFFFF') },
  { id: '8-3', month: 8, content: hillBase(false) },
  { id: '8-4', month: 8, content: `<g transform="translate(200,0) scale(-1,1)">${hillBase(false)}</g>` },
  // 9월
  { id: '9-1', month: 9, content: mumBase(1) + cupArt(), badge: specialStamp('국진×2', '#B45309', '#FEF08A') },
  { id: '9-2', month: 9, content: mumBase(2) + ribbonArtwork('cheongdan') },
  { id: '9-3', month: 9, content: mumBase(3) },
  { id: '9-4', month: 9, content: mumBase(4) },
  // 10월
  { id: '10-1', month: 10, content: mapleBase(1) + deerArt() },
  { id: '10-2', month: 10, content: mapleBase(2) + ribbonArtwork('cheongdan') },
  { id: '10-3', month: 10, content: mapleBase(3) },
  { id: '10-4', month: 10, content: mapleBase(4) },
  // 11월
  { id: '11-1', month: 11, content: paulowniaBase(false) + phoenixArt(), badge: gwangStamp(false) },
  { id: '11-2', month: 11, content: paulowniaBase(true), badge: specialStamp('쌍피×2', '#B91C1C', '#FEF08A') },
  { id: '11-3', month: 11, content: paulowniaBase(false) },
  { id: '11-4', month: 11, content: `<g transform="translate(200,0) scale(-1,1)">${paulowniaBase(false)}</g>` },
  // 12월
  { id: '12-1', month: 12, content: rainBase(false) + umbrellaManArt(), badge: gwangStamp(true) },
  { id: '12-2', month: 12, content: rainBase(false) + birdArt('#0F172A', '#38BDF8', 100, 152) },
  { id: '12-3', month: 12, content: rainBase(false) + ribbonArtwork('bi') },
  { id: '12-4', month: 12, content: rainBase(true) + lightningArt(), badge: specialStamp('쌍피×2', '#B91C1C', '#FEF08A') },
];

for (const c of cards) {
  const svg = wrapCard({
    monthLabel: monthStamp(c.month),
    badge: c.badge ?? '',
    content: c.content,
  });
  fs.writeFileSync(path.join(OUT_DIR, `${c.id}.svg`), svg, 'utf8');
}

// 보너스피 2장 (bonus-1: 쌍피, bonus-2: 삼피)
const bonusDefs = [
  { id: 'bonus-1', title: '보너스', sub: '쌍피', mult: '×2', bg: '#FEF3C7', accent: '#D97706' },
  { id: 'bonus-2', title: '보너스', sub: '삼피', mult: '×3', bg: '#FEE2E2', accent: '#DC2626' },
];

for (const b of bonusDefs) {
  const svg = wrapCard({
    bg: b.bg,
    border: '#B45309',
    monthLabel: monthStamp('★'),
    badge: specialStamp(`${b.sub}${b.mult}`, b.accent, '#FFFFFF'),
    content: `
      <rect x="24" y="24" width="152" height="252" rx="10" fill="none" stroke="${b.accent}" stroke-width="3" stroke-dasharray="8 6"/>
      <circle cx="100" cy="138" r="56" fill="${b.accent}" fill-opacity="0.16" stroke="${b.accent}" stroke-width="3"/>
      <text x="100" y="130" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="${b.accent}">${b.title}</text>
      <text x="100" y="168" text-anchor="middle" font-family="serif" font-size="38" font-weight="900" fill="#78350F">${b.sub}</text>
    `,
  });
  fs.writeFileSync(path.join(OUT_DIR, `${b.id}.svg`), svg, 'utf8');
}

// 화투 뒷면 (back.svg)
const backSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="200" height="300">
  <defs>
    <pattern id="hwatuPattern" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M10 0 L20 10 L10 20 L0 10 Z" fill="none" stroke="#FCA5A5" stroke-opacity="0.22" stroke-width="1.2"/>
      <circle cx="10" cy="10" r="2" fill="#FEF08A" fill-opacity="0.24"/>
    </pattern>
  </defs>
  <rect x="2" y="2" width="196" height="296" rx="16" ry="16" fill="#991B1B" stroke="#7F1D1D" stroke-width="3"/>
  <rect x="14" y="14" width="172" height="272" rx="10" ry="10" fill="#B91C1C"/>
  <rect x="14" y="14" width="172" height="272" rx="10" ry="10" fill="url(#hwatuPattern)"/>
  <rect x="22" y="22" width="156" height="256" rx="8" ry="8" fill="none" stroke="#FDE047" stroke-opacity="0.55" stroke-width="2"/>
  <circle cx="100" cy="150" r="34" fill="#7F1D1D" stroke="#FDE047" stroke-opacity="0.7" stroke-width="2.5"/>
  <circle cx="100" cy="150" r="22" fill="none" stroke="#FCA5A5" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="100" y="159" text-anchor="middle" font-family="serif" font-size="26" font-weight="900" fill="#FEF08A">花</text>
</svg>
`;
fs.writeFileSync(path.join(OUT_DIR, 'back.svg'), backSvg, 'utf8');

console.log(`Generated ${cards.length + bonusDefs.length + 1} SVG files in ${OUT_DIR}`);
