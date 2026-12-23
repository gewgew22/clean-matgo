"""
클린 맞고 PWA용 고화질 PNG 아이콘 생성기 (192x192, 512x512)
Chrome PWA 설치 조건 및 iOS apple-touch-icon 표준 충족용
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def render_icon(size: int) -> Image.Image:
    # 2x 슈퍼샘플링으로 부드러운 안티앨리어싱 적용
    scale = 2
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 배경: 전통 화투 청록 담요 색
    draw.rectangle([0, 0, s, s], fill="#0F4C3A")
    # 중앙 은은한 밝기 강조
    pad = int(s * 0.08)
    draw.ellipse([pad, pad, s - pad, s - pad], fill="#14664D")

    # 뒤쪽 화투패 (붉은 뒷면)
    card_w = int(s * 0.40)
    card_h = int(s * 0.58)
    back_card = Image.new("RGBA", (card_w, card_h), (0, 0, 0, 0))
    bd = ImageDraw.Draw(back_card)
    r = max(8, int(s * 0.04))
    bd.rounded_rectangle([0, 0, card_w - 1, card_h - 1], radius=r, fill="#991B1B", outline="#7F1D1D", width=max(2, int(s * 0.01)))
    m = max(6, int(s * 0.028))
    bd.rounded_rectangle([m, m, card_w - m, card_h - m], radius=max(4, r // 2), fill="#B91C1C", outline="#FDE047", width=max(2, int(s * 0.006)))

    back_rot = back_card.rotate(14, resample=Image.Resampling.BICUBIC, expand=True)
    bx = int(s * 0.44 - back_rot.width / 2)
    by = int(s * 0.51 - back_rot.height / 2)
    img.alpha_composite(back_rot, (bx, by))

    # 앞쪽 화투패 (송학 광 모티프)
    front_card = Image.new("RGBA", (card_w, card_h), (0, 0, 0, 0))
    fd = ImageDraw.Draw(front_card)
    fd.rounded_rectangle([0, 0, card_w - 1, card_h - 1], radius=r, fill="#DC2626", outline="#7F1D1D", width=max(2, int(s * 0.01)))
    fd.rounded_rectangle([m, m, card_w - m, card_h - m], radius=max(4, r // 2), fill="#FFFDF5")

    # 붉은 해
    sun_r = int(card_w * 0.22)
    sun_cx = int(card_w * 0.62)
    sun_cy = int(card_h * 0.30)
    fd.ellipse([sun_cx - sun_r, sun_cy - sun_r, sun_cx + sun_r, sun_cy + sun_r], fill="#DC2626")

    # 소나무 잎 뭉치
    fd.ellipse(
        [int(card_w * 0.22), int(card_h * 0.42), int(card_w * 0.86), int(card_h * 0.60)],
        fill="#15803D",
    )
    fd.ellipse(
        [int(card_w * 0.14), int(card_h * 0.56), int(card_w * 0.72), int(card_h * 0.74)],
        fill="#16A34A",
    )
    # 소나무 줄기
    fd.line(
        [(int(card_w * 0.18), int(card_h * 0.88)), (int(card_w * 0.54), int(card_h * 0.52))],
        fill="#451A03",
        width=max(4, int(card_w * 0.09)),
    )

    # 좌상단 황금 광 도장 원
    g_r = int(card_w * 0.13)
    g_cx = int(card_w * 0.27)
    g_cy = int(card_h * 0.20)
    fd.ellipse(
        [g_cx - g_r, g_cy - g_r, g_cx + g_r, g_cy + g_r],
        fill="#DC2626",
        outline="#FDE047",
        width=max(2, int(card_w * 0.025)),
    )
    inner_r = int(g_r * 0.45)
    fd.ellipse(
        [g_cx - inner_r, g_cy - inner_r, g_cx + inner_r, g_cy + inner_r],
        fill="#FEF08A",
    )

    front_rot = front_card.rotate(-8, resample=Image.Resampling.BICUBIC, expand=True)
    fx = int(s * 0.56 - front_rot.width / 2)
    fy = int(s * 0.50 - front_rot.height / 2)
    img.alpha_composite(front_rot, (fx, fy))

    return img.resize((size, size), Image.Resampling.LANCZOS)


for px in (192, 512):
    out_path = OUT_DIR / f"icon-{px}.png"
    render_icon(px).save(out_path, format="PNG", optimize=True)
    print(f"Generated {out_path}")
