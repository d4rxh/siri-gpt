import sys
import os
import urllib.parse
from PIL import Image, ImageDraw, ImageFont

DIAGRAMS_DIR = "/root/gpt/client/dist/diagrams"
os.makedirs(DIAGRAMS_DIR, exist_ok=True)

bn_bold = "/tmp/NotoSansBengali-Bold.ttf"
bn_reg = "/tmp/NotoSansBengali-Regular.ttf"
en_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
en_reg = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def get_font(is_bn, is_bold, size):
    if is_bn and os.path.exists(bn_bold):
        return ImageFont.truetype(bn_bold if is_bold else bn_reg, size)
    return ImageFont.truetype(en_bold if is_bold else en_reg, size)

def is_bengali_char(char):
    return ('\u0980' <= char <= '\u09ff') or ('\u0964' <= char <= '\u0965')

def draw_text_mixed(draw, x, y, text, size=15, is_bold=False, default_color=(35, 35, 45)):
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

def generate_supply_curve(output_path):
    W, H = 1350, 1020
    img = Image.new("RGB", (W, H), (253, 253, 255))
    draw = ImageDraw.Draw(img)

    for y in range(40, H, 34):
        draw.line([(30, y), (W - 30, y)], fill=(240, 244, 248), width=1)
    draw.line([(85, 30), (85, H - 30)], fill=(245, 180, 180), width=2)

    DARK_BLUE = (15, 45, 105)
    BLACK_INK = (35, 35, 45)
    RED_ACCENT = (210, 35, 35)
    GREEN_ACCENT = (20, 130, 80)
    GRID_DASH = (150, 165, 185)
    AXIS_COLOR = (25, 25, 30)

    draw_text_mixed(draw, 110, 38, "EXAM PREPARATION: SUPPLY CURVE (যোগান রেখা)", size=26, is_bold=True, default_color=DARK_BLUE)
    draw_text_mixed(draw, 110, 78, "Step-by-Step Pen & Paper Exam Guide | পরীক্ষার খাতায় যেভাবে আঁকবে", size=16, is_bold=False, default_color=(95, 105, 125))

    # Table
    tbl_x, tbl_y = 110, 130
    tbl_w, tbl_h = 410, 315
    draw.rounded_rectangle([tbl_x, tbl_y, tbl_x + tbl_w, tbl_y + tbl_h], radius=10, fill=(255, 255, 255), outline=(210, 220, 235), width=2)
    draw.rounded_rectangle([tbl_x, tbl_y, tbl_x + tbl_w, tbl_y + 44], radius=8, fill=(235, 243, 255))
    draw_text_mixed(draw, tbl_x + 15, tbl_y + 10, "১. যোগান সূচি (Supply Schedule)", size=17, is_bold=True, default_color=DARK_BLUE)

    col_y = tbl_y + 54
    draw.rectangle([tbl_x + 8, col_y, tbl_x + tbl_w - 8, col_y + 36], fill=(245, 248, 252))
    draw_text_mixed(draw, tbl_x + 16, col_y + 8, "বিন্দু (Point)", size=14, is_bold=True, default_color=BLACK_INK)
    draw_text_mixed(draw, tbl_x + 140, col_y + 8, "দাম / Price [₹] (P)", size=14, is_bold=True, default_color=BLACK_INK)
    draw_text_mixed(draw, tbl_x + 275, col_y + 8, "যোগান / Qty (S)", size=14, is_bold=True, default_color=BLACK_INK)

    schedule_data = [
        ("A", "₹  2", "1 একক (Unit)"),
        ("B", "₹  4", "2 একক (Units)"),
        ("C", "₹  6", "3 একক (Units)"),
        ("D", "₹  8", "4 একক (Units)"),
        ("E", "₹ 10", "5 একক (Units)"),
    ]
    for idx, (pt, p, q) in enumerate(schedule_data):
        row_y = col_y + 42 + (idx * 38)
        if idx % 2 == 1:
            draw.rectangle([tbl_x + 8, row_y - 4, tbl_x + tbl_w - 8, row_y + 32], fill=(250, 252, 255))
        draw.ellipse([tbl_x + 40, row_y, tbl_x + 66, row_y + 26], fill=(225, 238, 255), outline=DARK_BLUE, width=1)
        fnt_en = ImageFont.truetype(en_bold, 15)
        draw.text((tbl_x + 48, row_y + 4), pt, fill=DARK_BLUE, font=fnt_en)
        draw_text_mixed(draw, tbl_x + 165, row_y + 4, p, size=15, is_bold=True, default_color=BLACK_INK)
        draw_text_mixed(draw, tbl_x + 285, row_y + 4, q, size=14, is_bold=False, default_color=BLACK_INK)
        draw.line([(tbl_x + 8, row_y + 32), (tbl_x + tbl_w - 8, row_y + 32)], fill=(235, 240, 246), width=1)

    # Graph
    graph_box_x, graph_box_y = 545, 130
    graph_box_w, graph_box_h = 770, 855
    draw.rounded_rectangle([graph_box_x, graph_box_y, graph_box_x + graph_box_w, graph_box_y + graph_box_h], radius=10, fill=(255, 255, 255), outline=(210, 220, 235), width=2)
    draw.rounded_rectangle([graph_box_x, graph_box_y, graph_box_x + graph_box_w, graph_box_y + 44], radius=8, fill=(240, 248, 255))
    draw_text_mixed(draw, graph_box_x + 20, graph_box_y + 10, "২. যোগান রেখার জ্যামিতিক চিত্র (The Supply Curve Drawing)", size=18, is_bold=True, default_color=DARK_BLUE)

    OX = graph_box_x + 140
    OY = graph_box_y + 630
    AXIS_LEN_X = 540
    AXIS_LEN_Y = 510

    draw.line([(OX, OY), (OX + AXIS_LEN_X, OY)], fill=AXIS_COLOR, width=3)
    draw.line([(OX, OY), (OX, OY - AXIS_LEN_Y)], fill=AXIS_COLOR, width=3)
    draw.polygon([(OX + AXIS_LEN_X, OY), (OX + AXIS_LEN_X - 14, OY - 7), (OX + AXIS_LEN_X - 14, OY + 7)], fill=AXIS_COLOR)
    draw.polygon([(OX, OY - AXIS_LEN_Y), (OX - 7, OY - AXIS_LEN_Y + 14), (OX + 7, OY - AXIS_LEN_Y + 14)], fill=AXIS_COLOR)

    fnt_title = ImageFont.truetype(en_bold, 24)
    draw.text((OX - 28, OY + 8), "O", fill=BLACK_INK, font=fnt_title)
    draw.text((OX + AXIS_LEN_X + 15, OY - 14), "X", fill=BLACK_INK, font=fnt_title)
    draw_text_mixed(draw, OX + 120, OY + 44, "যোগানের পরিমাণ / Quantity Supplied (Q) →", size=16, is_bold=True, default_color=DARK_BLUE)
    draw.text((OX - 10, OY - AXIS_LEN_Y - 38), "Y", fill=BLACK_INK, font=fnt_title)
    draw_text_mixed(draw, OX - 130, OY - AXIS_LEN_Y - 6, "দাম / Price (P) [₹] ↑", size=16, is_bold=True, default_color=DARK_BLUE)

    step_x = 90
    step_y = 86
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

    points_coords = []
    pt_data = [("A", 1, 2), ("B", 2, 4), ("C", 3, 6), ("D", 4, 8), ("E", 5, 10)]
    for name, q_val, p_val in pt_data:
        cx = OX + q_val * step_x
        cy = OY - (p_val // 2) * step_y
        points_coords.append((name, cx, cy, p_val, q_val))
        for y_dash in range(cy, OY, 10):
            draw.line([(cx, y_dash), (cx, min(y_dash + 5, OY))], fill=GRID_DASH, width=2)
        for x_dash in range(OX, cx, 10):
            draw.line([(x_dash, cy), (min(x_dash + 5, cx), cy)], fill=GRID_DASH, width=2)

    # Upward sloping SS' line
    p_start_x = points_coords[0][1] - 45
    p_start_y = points_coords[0][2] + 45
    p_end_x = points_coords[-1][1] + 45
    p_end_y = points_coords[-1][2] - 45
    draw.line([(p_start_x, p_start_y), (p_end_x, p_end_y)], fill=(16, 149, 193), width=5)

    draw.text((p_start_x - 22, p_start_y + 10), "S", fill=(16, 149, 193), font=fnt_title)
    draw.text((p_end_x + 12, p_end_y - 20), "S'", fill=(16, 149, 193), font=fnt_title)
    draw_text_mixed(draw, p_end_x + 40, p_end_y - 18, "যোগান রেখা (SS')", size=15, is_bold=True, default_color=(16, 149, 193))

    for name, cx, cy, p_val, q_val in points_coords:
        draw.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=(255, 255, 255), outline=(16, 149, 193), width=3)
        draw.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=DARK_BLUE)
        draw_text_mixed(draw, cx + 12, cy - 25, f"{name} (₹{p_val}, {q_val}টি)", size=15, is_bold=True, default_color=DARK_BLUE)

    img.save(output_path, "PNG", quality=95)

def generate_generic_diagram(title, topic, output_path):
    W, H = 1200, 800
    img = Image.new("RGB", (W, H), (252, 252, 255))
    draw = ImageDraw.Draw(img)

    for y in range(40, H, 34):
        draw.line([(30, y), (W - 30, y)], fill=(240, 244, 248), width=1)
    draw.line([(85, 30), (85, H - 30)], fill=(245, 180, 180), width=2)

    DARK_BLUE = (15, 45, 105)
    BLACK_INK = (35, 35, 45)

    draw_text_mixed(draw, 110, 45, f"EXAM STUDY DIAGRAM: {title.upper()}", size=24, is_bold=True, default_color=DARK_BLUE)
    draw_text_mixed(draw, 110, 85, "Step-by-Step Pen & Paper Exam Concept Drawing | পরীক্ষার চিত্র", size=15, is_bold=False, default_color=(95, 105, 125))

    # Box
    draw.rounded_rectangle([110, 140, W - 60, H - 60], radius=12, fill=(255, 255, 255), outline=(210, 220, 235), width=2)

    # Center schematic box
    cx, cy = (W + 50) // 2, (H + 80) // 2
    draw.rounded_rectangle([cx - 240, cy - 140, cx + 240, cy + 140], radius=16, fill=(245, 250, 255), outline=DARK_BLUE, width=3)
    draw_text_mixed(draw, cx - 180, cy - 80, f"📘 {title}", size=20, is_bold=True, default_color=DARK_BLUE)
    draw_text_mixed(draw, cx - 210, cy - 20, f"Topic: {topic}", size=16, is_bold=False, default_color=BLACK_INK)
    draw_text_mixed(draw, cx - 210, cy + 30, "Pen-and-paper exam drawing structure", size=14, is_bold=False, default_color=(80, 90, 110))

    img.save(output_path, "PNG", quality=95)

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "demand_curve"
    out = sys.argv[2] if len(sys.argv) > 2 else "/root/gpt/client/dist/demand_curve.png"
    if "supply" in mode.lower():
        generate_supply_curve(out)
    else:
        generate_generic_diagram("Educational Concept", mode, out)
