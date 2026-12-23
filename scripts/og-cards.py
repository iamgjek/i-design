#!/usr/bin/env python3
"""Regenerate all OG cards (1200x630) in the A2 cream layout.

Usage (from repo root):
    python3 scripts/og-cards.py            # all cards
    python3 scripts/og-cards.py home       # only named cards

Copy/poses come from the `cards` array in scripts/social.swift plus
EXTRA_CARDS below. Brand assets live in assets/brand/ (from the CIS pack).
Font: Noto Sans CJK Bold TTC, index 3 = TC
(/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc on Debian/Ubuntu;
override with OG_FONT=/path/to/font.ttc). Requires Pillow + cairosvg.
Output: public/social/<name>.jpg, JPEG quality 84.
"""
import io
import os
import re
import sys

import cairosvg
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1200, 630
CREAM = (251, 245, 228)  # #FBF5E4
INK = (40, 30, 24)  # #281E18
ORANGE = (232, 104, 59)  # #E8683B
FONT_PATH = os.environ.get(
    "OG_FONT", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
)
FONT_INDEX = 3  # Noto Sans CJK TC Bold inside the TTC

EXTRA_CARDS = [
    ("tools-website-checklist-sample", "範例報告", "長什麼樣子？", "八項自查  /  模擬示範", "think"),
    ("insights-ai-search-visibility", "ChatGPT 找不到", "你的品牌？", "AI 搜尋能見度自查", "think"),
    # Copy read from the previous card; not present in social.swift.
    ("ai-website-checkup", "客人在哪一步", "停下來了？", "免費自查  /  從搜尋走到收信", "think"),
    # Portfolio pages (phase29, 2026-12-23).
    ("portfolio", "做過的網站", "修好的卡關", "作品集  /  問題、做法與結果", "cheer"),
    ("portfolio-genius-website", "Genius 官網", "改版與產品單頁", "網站改版案例", "coding"),
    ("portfolio-brand-websites", "品牌官網", "三種語氣", "精品  /  農場食品  /  企業", "wave"),
    ("portfolio-dashboard-ui", "儀表板 UI", "複雜資料變好讀", "IoV  /  CDN  /  Asset", "think"),
    ("portfolio-mess-book", "mess-book", "品牌全案", "VI  /  App  /  網站", "cheer"),
    ("portfolio-logo-design", "LOGO 設計", "字標與印刷應用", "日日好魚  /  JSDWAY", "coffee"),
    ("portfolio-esun-icash", "玉山 icash", "活動頁", "金融品牌 RWD 版式", "badge"),
    ("portfolio-templates-ecommerce", "模板與電商", "小店家也能用", "Google Sites  /  LoveBuy", "wave"),
    ("portfolio-58play-payment", "58Play", "支付流程設計", "付款表單與信任感", "think"),
]


def load_cards():
    src = open(os.path.join(ROOT, "scripts/social.swift"), encoding="utf-8").read()
    cards = re.findall(r'\("([^"]+)","([^"]*)","([^"]*)","([^"]*)","([^"]+)"\)', src)
    return cards + EXTRA_CARDS


def font(size):
    return ImageFont.truetype(FONT_PATH, size, index=FONT_INDEX)


def fit_size(draw, lines, max_width, start=96, floor=54):
    size = start
    while size > floor:
        f = font(size)
        if all(draw.textlength(line, font=f) <= max_width for line in lines):
            return size
        size -= 4
    return floor


def bean_image(pose, width):
    path = os.path.join(ROOT, "public/lazy-bean", pose + ".svg")
    png = cairosvg.svg2png(url=path, output_width=width * 2, output_height=width * 2)
    im = Image.open(io.BytesIO(png)).convert("RGBA")
    return im.resize((width, width), Image.LANCZOS)


def render(card):
    name, line1, line2, caption, pose = card
    im = Image.new("RGB", (W, H), CREAM)

    # Asterisk watermark, top-right, partially bleeding off canvas.
    mark = Image.open(os.path.join(ROOT, "assets/brand/logo-mark-asterisk.png")).convert("RGBA")
    mark = mark.resize((560, 560), Image.LANCZOS)
    alpha = mark.getchannel("A").point(lambda a: int(a * 0.13))
    mark.putalpha(alpha)
    im.paste(mark, (W - 430, -210), mark)

    # Lazy Bean, bottom-right, slight bottom bleed.
    bean = bean_image(pose, 430)
    im.paste(bean, (W - 452, H - 430 + 18), bean)

    draw = ImageDraw.Draw(im)

    # Logo top-left.
    logo = Image.open(os.path.join(ROOT, "assets/brand/logo-horizontal.png")).convert("RGBA")
    logo_w = 210
    logo = logo.resize((logo_w, round(logo.height * logo_w / logo.width)), Image.LANCZOS)
    im.paste(logo, (72, 52), logo)

    # Title block in the lower half; shrink long titles to avoid the bean.
    lines = [line1, line2]
    size = fit_size(draw, lines, max_width=680)
    title_font = font(size)
    line_h = round(size * 1.18)
    y = 238
    for line in lines:
        draw.text((72, y), line, font=title_font, fill=INK)
        y += line_h

    # Orange bar under the title, caption below it.
    bar_y = y + 14
    draw.rectangle([72, bar_y, 72 + 100, bar_y + 14], fill=ORANGE)
    caption_size = fit_size(draw, [caption], max_width=680, start=32, floor=24)
    draw.text((72, bar_y + 36), caption, font=font(caption_size), fill=INK)

    out = os.path.join(ROOT, "public/social", name + ".jpg")
    im.save(out, "JPEG", quality=84, optimize=True)
    return out


def main():
    wanted = sys.argv[1:]
    cards = [c for c in load_cards() if not wanted or c[0] in wanted]
    for card in cards:
        out = render(card)
        print(card[0], os.path.getsize(out))
    print(f"{len(cards)} cards")


if __name__ == "__main__":
    main()
