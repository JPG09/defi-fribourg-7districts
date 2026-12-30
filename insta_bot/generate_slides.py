import os
import json
import urllib.request
from datetime import datetime, date, timezone, timedelta
from PIL import Image, ImageDraw, ImageFont

SHEET_URL = "https://script.google.com/macros/s/AKfycbyaYIpEncC32SXo-ko6ecZCR5vcWi1iGBUSomi7Mg3wueAICDugz9kiQYi8DxDnFksqUg/exec"
TARGET_DATE = date(2027, 5, 28)
OUT_DIR = "insta_output"
os.makedirs(OUT_DIR, exist_ok=True)

def load_font(size, bold=False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def fetch_data():
    try:
        req = urllib.request.Request(SHEET_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read().decode("utf-8", errors="replace"))
    except Exception as e:
        print("Erreur lecture Sheets:", e)
        return {"scores": [], "mecenes": []}

def normalize_scores(raw_scores):
    normalized = []
    for s in raw_scores:
        if isinstance(s, dict):
            normalized.append({
                "date": str(s.get("date", "")),
                "pseudo": str(s.get("pseudo", "")).strip() or "Coureur",
                "mode": str(s.get("mode", "")),
                "tries": int(s.get("tries", 0) or 0),
                "sec": float(s.get("sec", 9999) or 9999),
            })
        elif isinstance(s, (list, tuple)) and len(s) >= 6:
            normalized.append({
                "date": str(s[0]),
                "pseudo": str(s[2]).strip() or "Coureur",
                "mode": str(s[3]),
                "tries": int(s[4] or 0),
                "sec": float(s[5] or 9999),
            })
    return normalized

def count_valid_mecenes(raw_mecenes):
    valid = []
    for m in raw_mecenes:
        if isinstance(m, dict):
            if str(m.get("pseudo", "")).strip() or str(m.get("code", "")).strip():
                valid.append(m)
        elif isinstance(m, (list, tuple)) and len(m) >= 3:
            if str(m[1]).strip() or str(m[2]).strip():
                valid.append(m)
    return len(valid)

def draw_gradient_bg(w, h):
    img = Image.new("RGB", (w, h), "#090d16")
    draw = ImageDraw.Draw(img)
    for y in range(h):
        ratio = y / h
        r = int(9 + (15 - 9) * ratio)
        g = int(13 + (23 - 13) * ratio)
        b = int(22 + (42 - 22) * ratio)
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    return img, draw

def make_slide1(mecenes_count):
    W, H = 1080, 1350
    img, draw = draw_gradient_bg(W, H)
    f_tag = load_font(31, True)
    f_title = load_font(64, True)
    f_sub = load_font(31, False)
    f_big = load_font(110, True)
    f_med = load_font(34, True)
    f_small = load_font(28, False)

    draw.rounded_rectangle([50, 50, W-50, H-50], radius=45, outline="#38bdf8", width=4, fill="#0f172a")

    draw.text((W//2, 130), "DÉFI SOLIDAIRE • TOUR DES 7 DISTRICTS", fill="#38bdf8", font=f_tag, anchor="mm")
    draw.text((W//2, 215), "180 KM • 7'000 M D+", fill="#ffffff", font=f_title, anchor="mm")
    draw.text((W//2, 285), "100 % au profit d'AEMO & SEP Fribourg (Les Maillons)", fill="#cbd5e1", font=f_sub, anchor="mm")

    days_left = max(0, (TARGET_DATE - date.today()).days)
    draw.rounded_rectangle([100, 355, W-100, 620], radius=32, fill="#1e293b", outline="#334155", width=2)
    draw.text((W//2, 415), "DÉPART LE 28 MAI 2027", fill="#94a3b8", font=f_tag, anchor="mm")
    draw.text((W//2, 525), f"J - {days_left}", fill="#fbbf24", font=f_big, anchor="mm")

    chf_total = mecenes_count * 5
    pct = min(1.0, mecenes_count / 100.0)
    draw.rounded_rectangle([100, 665, W-100, 995], radius=32, fill="#1e293b", outline="#22c55e", width=3)
    draw.text((W//2, 725), "OBJECTIF : 100 MÉCÈNES (500 CHF)", fill="#4ade80", font=f_tag, anchor="mm")
    draw.text((W//2, 805), f"{mecenes_count} / 100 Mécènes ({chf_total} CHF)", fill="#ffffff", font=f_med, anchor="mm")

    bar_x1, bar_y1, bar_x2, bar_y2 = 150, 875, W-150, 930
    draw.rounded_rectangle([bar_x1, bar_y1, bar_x2, bar_y2], radius=25, fill="#090d16")
    fill_w = max(40, int((bar_x2 - bar_x1) * pct)) if mecenes_count > 0 else 0
    if fill_w > 0:
        draw.rounded_rectangle([bar_x1, bar_y1, bar_x1 + fill_w, bar_y2], radius=25, fill="#22c55e")

    draw.text((W//2, 1085), "Joue gratuitement à Defi_Code & Defi_Bloc !", fill="#f8fafc", font=f_med, anchor="mm")
    draw.text((W//2, 1148), "Commente DEFI ou FRIBOURG pour recevoir le lien >>>", fill="#38bdf8", font=f_tag, anchor="mm")
    draw.text((W//2, 1245), f"Mise à jour : {datetime.now().strftime('%d.%m.%Y')} • Création JPG", fill="#64748b", font=f_small, anchor="mm")

    img.save(os.path.join(OUT_DIR, "slide1_defi.png"))

def make_slide2(raw_scores):
    W, H = 1080, 1350
    img, draw = draw_gradient_bg(W, H)
    f_tag = load_font(32, True)
    f_title = load_font(58, True)
    f_sec = load_font(36, True)
    f_row = load_font(32, False)

    scores = normalize_scores(raw_scores)

    draw.rounded_rectangle([50, 50, W-50, H-50], radius=45, outline="#fbbf24", width=4, fill="#0f172a")
    draw.text((W//2, 130), "CLASSEMENT SOLIDAIRE GÉNÉRAL", fill="#fbbf24", font=f_tag, anchor="mm")
    draw.text((W//2, 205), "★ PODIUM TOP 3 ★", fill="#ffffff", font=f_title, anchor="mm")

    mm_scores = [
        s for s in scores
        if not s["mode"].startswith("Tetris")
        and not s["mode"].startswith("Defi_Bloc")
        and s["tries"] >= 1
    ]
    mm_scores.sort(key=lambda x: (x["tries"], x["sec"]))

    tet_scores = [
        s for s in scores
        if s["mode"].startswith("Tetris")
        or s["mode"].startswith("Defi_Bloc")
    ]
    def parse_pts(s):
        try:
            return int(s["mode"].split("(")[1].split("pts")[0])
        except Exception:
            return 0
    tet_scores.sort(key=lambda x: -parse_pts(x))

    ranks = ["#1", "#2", "#3"]

    draw.rounded_rectangle([90, 280, W-90, 690], radius=28, fill="#1e293b", outline="#38bdf8", width=2)
    draw.text((W//2, 335), "DEFI_CODE — TOP 3", fill="#38bdf8", font=f_sec, anchor="mm")
    if not mm_scores:
        draw.text((W//2, 490), "Aucune partie enregistrée — À toi de jouer !", fill="#94a3b8", font=f_row, anchor="mm")
    else:
        for idx, s in enumerate(mm_scores[:3]):
            y = 425 + idx * 80
            sec_str = f"{s['sec']:.1f}".rstrip("0").rstrip(".")
            line = f"{ranks[idx]}   {s['pseudo']}  —  {s['tries']} essais ({sec_str}s)"
            draw.text((140, y), line, fill="#f8fafc", font=f_row, anchor="lm")

    draw.rounded_rectangle([90, 735, W-90, 1145], radius=28, fill="#1e293b", outline="#4ade80", width=2)
    draw.text((W//2, 790), "DEFI_BLOC — TOP 3", fill="#4ade80", font=f_sec, anchor="mm")
    if not tet_scores:
        draw.text((W//2, 945), "Aucun score enregistré — Lance une partie !", fill="#94a3b8", font=f_row, anchor="mm")
    else:
        for idx, s in enumerate(tet_scores[:3]):
            y = 880 + idx * 80
            pts = parse_pts(s)
            line = f"{ranks[idx]}   {s['pseudo']}  —  {pts} pts"
            draw.text((140, y), line, fill="#f8fafc", font=f_row, anchor="lm")

    draw.text((W//2, 1225), "Soutiens l'AEMO & SEP Fribourg dès 5 CHF ♥", fill="#fbbf24", font=f_tag, anchor="mm")
    img.save(os.path.join(OUT_DIR, "slide2_top3.png"))

if __name__ == "__main__":
    data = fetch_data()
    mecenes_count = count_valid_mecenes(data.get("mecenes", []))
    make_slide1(mecenes_count)
    make_slide2(data.get("scores", []))
    print(f"Slides Instagram propres générées ! ({mecenes_count} mécènes validés)")
