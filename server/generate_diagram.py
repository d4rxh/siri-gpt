import os
from PIL import Image, ImageDraw, ImageFont

def generate_demand_curve_diagram():
    W, H = 1350, 1020
    img = Image.new("RGB", (W, H), (253, 253, 255))
    draw = ImageDraw.Draw(img)

    bn_bold = "/tmp/NotoSansBengali-Bold.ttf"
    bn_reg = "/tmp/NotoSansBengali-Regular.ttf"
    en_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    en_reg = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

    def get_font(is_bn, is_bold, size):
        if is_bn:
            return ImageFont.truetype(bn_bold if is_bold else bn_reg, size)
        else:
            return ImageFont.truetype(en_bold if is_bold else en_reg, size)

    def is_bengali_char(char):
        return ('\u0980' <= char <= '\u09ff') or ('\u0964' <= char <= '\u0965')

    def draw_text_mixed(x, y, text, size=15, is_bold=False, default_color=(35, 35, 45)):
        curr_x = x
        segments = []
        curr_seg = ""
        curr_is_bn = False

        for ch in text:
            ch_bn = is_bengali_char(ch)
            if not curr_seg:
                curr_seg = ch
                curr_is_bn = ch_bn
            elif ch_bn == curr_is_bn or ch in " \t,.:;!?()[]{}-+/*=<>%'\"":
                curr_seg += ch
            else:
                segments.append((curr_seg, curr_is_bn))
                curr_seg = ch
                curr_is_bn = ch_bn
        if curr_seg:
            segments.append((curr_seg, curr_is_bn))

        for seg_text, seg_bn in segments:
            fnt = get_font(seg_bn, is_bold, size)
            draw.text((curr_x, y), seg_text, fill=default_color, font=fnt)
            bbox = fnt.getbbox(seg_text)
            seg_w = bbox[2] - bbox[0] if bbox else len(seg_text) * 8
            curr_x += seg_w
        return curr_x

    # Notebook ruling
    for y in range(40, H, 34):
        draw.line([(30, y), (W - 30, y)], fill=(240, 244, 248), width=1)
    
    # Red margin
    draw.line([(85, 30), (85, H - 30)], fill=(245, 180, 180), width=2)

    DARK_BLUE = (15, 45, 105)
    BLACK_INK = (35, 35, 45)
    RED_ACCENT = (210, 35, 35)
    GREEN_ACCENT = (20, 130, 80)
    GRID_DASH = (150, 165, 185)
    AXIS_COLOR = (25, 25, 30)

    # Header
    draw_text_mixed(110, 38, "EXAM PREPARATION: DEMAND CURVE (চাহিদা রেখা)", size=26, is_bold=True, default_color=DARK_BLUE)
    draw_text_mixed(110, 78, "Step-by-Step Pen & Paper Exam Guide | পরীক্ষার খাতায় যেভাবে নিখুঁতভাবে আঁকবে ও লিখবে", size=16, is_bold=False, default_color=(95, 105, 125))

    # ---------------------------------------------
    # 1. DEMAND SCHEDULE TABLE
    # ---------------------------------------------
    tbl_x, tbl_y = 110, 130
    tbl_w, tbl_h = 410, 315

    draw.rounded_rectangle([tbl_x, tbl_y, tbl_x + tbl_w, tbl_y + tbl_h], radius=10, fill=(255, 255, 255), outline=(210, 220, 235), width=2)
    draw.rounded_rectangle([tbl_x, tbl_y, tbl_x + tbl_w, tbl_y + 44], radius=8, fill=(235, 243, 255))
    draw_text_mixed(tbl_x + 15, tbl_y + 10, "১. কাল্পনিক চাহিদা সূচি (Demand Schedule)", size=17, is_bold=True, default_color=DARK_BLUE)

    col_y = tbl_y + 54
    draw.rectangle([tbl_x + 8, col_y, tbl_x + tbl_w - 8, col_y + 36], fill=(245, 248, 252))
    draw_text_mixed(tbl_x + 16, col_y + 8, "বিন্দু (Point)", size=14, is_bold=True, default_color=BLACK_INK)
    draw_text_mixed(tbl_x + 140, col_y + 8, "দাম / Price [₹] (P)", size=14, is_bold=True, default_color=BLACK_INK)
    draw_text_mixed(tbl_x + 275, col_y + 8, "চাহিদা / Qty (Q)", size=14, is_bold=True, default_color=BLACK_INK)

    schedule_data = [
        ("A", "₹ 10", "1 একক (Unit)"),
        ("B", "₹  8", "2 একক (Units)"),
        ("C", "₹  6", "3 একক (Units)"),
        ("D", "₹  4", "4 একক (Units)"),
        ("E", "₹  2", "5 একক (Units)"),
    ]

    for idx, (pt, p, q) in enumerate(schedule_data):
        row_y = col_y + 42 + (idx * 38)
        if idx % 2 == 1:
            draw.rectangle([tbl_x + 8, row_y - 4, tbl_x + tbl_w - 8, row_y + 32], fill=(250, 252, 255))
        
        # Circle badge
        draw.ellipse([tbl_x + 40, row_y, tbl_x + 66, row_y + 26], fill=(225, 238, 255), outline=DARK_BLUE, width=1)
        fnt_en = ImageFont.truetype(en_bold, 15)
        draw.text((tbl_x + 48, row_y + 4), pt, fill=DARK_BLUE, font=fnt_en)

        draw_text_mixed(tbl_x + 165, row_y + 4, p, size=15, is_bold=True, default_color=BLACK_INK)
        draw_text_mixed(tbl_x + 285, row_y + 4, q, size=14, is_bold=False, default_color=BLACK_INK)
        draw.line([(tbl_x + 8, row_y + 32), (tbl_x + tbl_w - 8, row_y + 32)], fill=(235, 240, 246), width=1)

    # ---------------------------------------------
    # 2. KEY CONCEPTS & EXAM INSTRUCTIONS
    # ---------------------------------------------
    rule_x, rule_y = 110, 465
    rule_w, rule_h = 410, 520

    draw.rounded_rectangle([rule_x, rule_y, rule_x + rule_w, rule_y + rule_h], radius=10, fill=(255, 255, 255), outline=(210, 220, 235), width=2)
    draw.rounded_rectangle([rule_x, rule_y, rule_x + rule_w, rule_y + 44], radius=8, fill=(254, 242, 242))
    draw_text_mixed(rule_x + 15, rule_y + 10, "২. চাহিদা বিধি ও মূল সূত্র (Key Rules)", size=17, is_bold=True, default_color=RED_ACCENT)

    rules_lines = [
        ("• চাহিদা বিধি (Law of Demand):", True, DARK_BLUE, 15),
        ("  অন্যান্য অবস্থা অপরিবর্তিত থাকলে, কোনো দ্রব্যের", False, BLACK_INK, 14),
        ("  দাম বাড়লে চাহিদা কমে এবং দাম কমলে চাহিদা বাড়ে।", False, BLACK_INK, 14),
        ("", False, BLACK_INK, 8),
        ("• গাণিতিক সম্পর্ক (Inverse Relation):", True, DARK_BLUE, 15),
        ("  Q_d = f(P)   [যেখানে f'(P) < 0]", False, DARK_BLUE, 15),
        ("  দাম (Price) ↑  ==>  চাহিদা (Demand) ↓", False, RED_ACCENT, 14),
        ("  দাম (Price) ↓  ==>  চাহিদা (Demand) ↑", False, GREEN_ACCENT, 14),
        ("", False, BLACK_INK, 8),
        ("• চাহিদা রেখার বৈশিষ্ট্য (Properties):", True, DARK_BLUE, 15),
        ("  ১. রেখাটি বাম থেকে ডানে নিম্নগামী (Downward sloping)", False, BLACK_INK, 14),
        ("  ২. রেখাটির ঢাল (Slope) সর্বদা ঋণাত্মক (Negative)", False, BLACK_INK, 14),
        ("  ৩. কারণ: ক্রমহ্রাসমান প্রান্তিক উপযোগ বিধি।", False, BLACK_INK, 14),
        ("", False, BLACK_INK, 8),
        ("• পরীক্ষায় পেন-পেপার ড্রয়িং টিপস (Exam Tips):", True, GREEN_ACCENT, 15),
        ("  ১. স্কেল ও পেন্সিল দিয়ে OY এবং OX দুটি সরল অক্ষ আঁকো।", False, BLACK_INK, 13),
        ("  ২. OY অক্ষে দাম (P) ও OX অক্ষে পরিমাণ (Q) লেবেল করো।", False, BLACK_INK, 13),
        ("  ৩. ড্যাশ ড্যাশ (---) দিয়ে A, B, C, D বিন্দু চিহ্নিত করো।", False, BLACK_INK, 13),
        ("  ৪. বিন্দুগুলো স্কেল দিয়ে মিলিয়ে লাল/নীল পেন দিয়ে DD' টানো।", False, BLACK_INK, 13),
        ("  ৫. মূলবিন্দুতে 'O' এবং তীরে 'X' ও 'Y' পরিষ্কার লিখবে।", False, BLACK_INK, 13),
    ]

    curr_y = rule_y + 54
    for line, is_b, col, sz in rules_lines:
        if line == "":
            curr_y += sz
            continue
        draw_text_mixed(rule_x + 16, curr_y, line, size=sz, is_bold=is_b, default_color=col)
        curr_y += 24

    # ---------------------------------------------
    # 3. RIGHT SECTION: THE GRAPH (চাহিদা রেখা চিত্র)
    # ---------------------------------------------
    graph_box_x, graph_box_y = 545, 130
    graph_box_w, graph_box_h = 770, 855

    draw.rounded_rectangle([graph_box_x, graph_box_y, graph_box_x + graph_box_w, graph_box_y + graph_box_h], radius=10, fill=(255, 255, 255), outline=(210, 220, 235), width=2)
    draw.rounded_rectangle([graph_box_x, graph_box_y, graph_box_x + graph_box_w, graph_box_y + 44], radius=8, fill=(240, 248, 255))
    draw_text_mixed(graph_box_x + 20, graph_box_y + 10, "৩. চাহিদা রেখার জ্যামিতিক চিত্র (The Demand Curve Drawing)", size=18, is_bold=True, default_color=DARK_BLUE)

    OX = graph_box_x + 140
    OY = graph_box_y + 630
    AXIS_LEN_X = 540
    AXIS_LEN_Y = 510

    # Grid
    for gx in range(OX + 90, OX + AXIS_LEN_X, 90):
        draw.line([(gx, OY - AXIS_LEN_Y + 20), (gx, OY)], fill=(242, 246, 252), width=1)
    for gy in range(OY - 85, OY - AXIS_LEN_Y + 20, -85):
        draw.line([(OX, gy), (OX + AXIS_LEN_X - 20, gy)], fill=(242, 246, 252), width=1)

    # Primary Axes
    draw.line([(OX, OY), (OX + AXIS_LEN_X, OY)], fill=AXIS_COLOR, width=3)
    draw.line([(OX, OY), (OX, OY - AXIS_LEN_Y)], fill=AXIS_COLOR, width=3)

    # Arrows
    draw.polygon([(OX + AXIS_LEN_X, OY), (OX + AXIS_LEN_X - 14, OY - 7), (OX + AXIS_LEN_X - 14, OY + 7)], fill=AXIS_COLOR)
    draw.polygon([(OX, OY - AXIS_LEN_Y), (OX - 7, OY - AXIS_LEN_Y + 14), (OX + 7, OY - AXIS_LEN_Y + 14)], fill=AXIS_COLOR)

    # Origin O
    fnt_title = ImageFont.truetype(en_bold, 24)
    draw.text((OX - 28, OY + 8), "O", fill=BLACK_INK, font=fnt_title)

    # Axis Labels
    draw.text((OX + AXIS_LEN_X + 15, OY - 14), "X", fill=BLACK_INK, font=fnt_title)
    draw_text_mixed(OX + 120, OY + 44, "চাহিদার পরিমাণ / Quantity Demanded (Q) [এককে] →", size=16, is_bold=True, default_color=DARK_BLUE)

    draw.text((OX - 10, OY - AXIS_LEN_Y - 38), "Y", fill=BLACK_INK, font=fnt_title)
    draw_text_mixed(OX - 130, OY - AXIS_LEN_Y - 6, "দাম / Price", size=16, is_bold=True, default_color=DARK_BLUE)
    draw_text_mixed(OX - 120, OY - AXIS_LEN_Y + 22, "(P) [₹] ↑", size=16, is_bold=True, default_color=DARK_BLUE)

    step_x = 90
    step_y = 86

    points_coords = []
    prices = [2, 4, 6, 8, 10]
    qtys = [1, 2, 3, 4, 5]

    for i, q in enumerate(qtys):
        qx = OX + (i + 1) * step_x
        draw.line([(qx, OY), (qx, OY + 7)], fill=AXIS_COLOR, width=2)
        fnt_tick = ImageFont.truetype(en_bold, 17)
        draw.text((qx - 6, OY + 12), str(q), fill=BLACK_INK, font=fnt_tick)

    for i, p in enumerate(prices):
        py = OY - (i + 1) * step_y
        draw.line([(OX - 7, py), (OX, py)], fill=AXIS_COLOR, width=2)
        fnt_tick = ImageFont.truetype(en_bold, 17)
        draw.text((OX - 36, py - 12), str(p), fill=BLACK_INK, font=fnt_tick)

    pt_data = [
        ("A", 1, 10),
        ("B", 2, 8),
        ("C", 3, 6),
        ("D", 4, 4),
        ("E", 5, 2),
    ]

    for name, q_val, p_val in pt_data:
        cx = OX + q_val * step_x
        cy = OY - (p_val // 2) * step_y
        points_coords.append((name, cx, cy, p_val, q_val))

        # Dashed projections
        for y_dash in range(cy, OY, 10):
            draw.line([(cx, y_dash), (cx, min(y_dash + 5, OY))], fill=GRID_DASH, width=2)
        for x_dash in range(OX, cx, 10):
            draw.line([(x_dash, cy), (min(x_dash + 5, cx), cy)], fill=GRID_DASH, width=2)

    # Demand Curve Line (DD')
    p_start_x = points_coords[0][1] - 45
    p_start_y = points_coords[0][2] - 42
    p_end_x = points_coords[-1][1] + 45
    p_end_y = points_coords[-1][2] + 42

    draw.line([(p_start_x, p_start_y), (p_end_x, p_end_y)], fill=(220, 38, 38), width=5)

    # DD' Labels
    draw.text((p_start_x - 18, p_start_y - 32), "D", fill=(220, 38, 38), font=fnt_title)
    draw.text((p_end_x + 10, p_end_y - 20), "D'", fill=(220, 38, 38), font=fnt_title)
    draw_text_mixed(p_end_x + 38, p_end_y - 18, "চাহিদা রেখা (DD')", size=15, is_bold=True, default_color=(220, 38, 38))

    # Points labels
    for name, cx, cy, p_val, q_val in points_coords:
        draw.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=(255, 255, 255), outline=(220, 38, 38), width=3)
        draw.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=DARK_BLUE)
        draw_text_mixed(cx + 12, cy - 25, f"{name} (₹{p_val}, {q_val}টি)", size=15, is_bold=True, default_color=DARK_BLUE)

    # Downward slope arrow
    arrow_x1, arrow_y1 = OX + 280, OY - 340
    arrow_x2, arrow_y2 = OX + 345, OY - 275
    draw.line([(arrow_x1, arrow_y1), (arrow_x2, arrow_y2)], fill=(220, 38, 38), width=3)
    draw.polygon([(arrow_x2, arrow_y2), (arrow_x2 - 12, arrow_y2 - 2), (arrow_x2 - 2, arrow_y2 - 12)], fill=(220, 38, 38))
    draw_text_mixed(arrow_x1 + 35, arrow_y1 - 10, "ঋণাত্মক ঢাল (Negative Slope) ↓", size=15, is_bold=True, default_color=(220, 38, 38))

    # Bottom explanation box
    summary_y = OY + 88
    draw.rounded_rectangle([graph_box_x + 20, summary_y, graph_box_x + graph_box_w - 20, summary_y + 115], radius=8, fill=(248, 250, 253), outline=(224, 230, 240), width=1)
    draw_text_mixed(graph_box_x + 30, summary_y + 10, "পরীক্ষায় লেখার নিখুঁত ব্যাখ্যা (Exam Explanation):", size=15, is_bold=True, default_color=DARK_BLUE)
    draw_text_mixed(graph_box_x + 30, summary_y + 38, "১. চিত্রে OY অক্ষে দ্রব্যের দাম (Price) এবং OX অক্ষে চাহিদার পরিমাণ (Quantity Demanded) পরিমাপ করা হয়েছে।", size=14, is_bold=False, default_color=BLACK_INK)
    draw_text_mixed(graph_box_x + 30, summary_y + 62, "২. দাম ₹১০ থেকে কমে ₹৮, ₹৬, ₹৪ ও ₹২ হলে চাহিদা বেড়ে যথাক্রমে ১, ২, ৩, ৪ ও ৫ একক হয়। প্রাপ্ত বিন্দু A, B, C, D, E।", size=14, is_bold=False, default_color=BLACK_INK)
    draw_text_mixed(graph_box_x + 30, summary_y + 86, "৩. এই বিন্দুগুলো যুক্ত করে বাম দিক থেকে ডান দিকে নিম্নগামী DD' চাহিদা রেখা পাওয়া যায়, যা দাম ও চাহিদার বিপরীত সম্পর্ক প্রমাণ করে।", size=14, is_bold=False, default_color=BLACK_INK)

    # Save
    out_dir_dist = "/root/gpt/client/dist"
    out_dir_public = "/root/gpt/client/public"
    os.makedirs(out_dir_dist, exist_ok=True)
    os.makedirs(out_dir_public, exist_ok=True)

    dist_path = os.path.join(out_dir_dist, "demand_curve.png")
    public_path = os.path.join(out_dir_public, "demand_curve.png")

    img.save(dist_path, "PNG", quality=95)
    img.save(public_path, "PNG", quality=95)
    print(f"Successfully generated clean diagram at {dist_path}")

if __name__ == "__main__":
    generate_demand_curve_diagram()
