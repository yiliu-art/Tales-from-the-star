"""Generate the 12 card shapes as SVG. Canvas is exactly 8 x 8 cm; 1 unit = 0.1 mm,
so the 800-unit viewBox is 80 mm. Every shape stays inside a 760-unit (7.6 cm) box,
leaving 2 mm clear on each side, so nothing exceeds 8 cm even if trimmed tightly."""
import math, os, sys

# Usage: python3 tools/make_shapes.py assets/cards/shapes
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
C = 400  # centre
f = lambda v: f"{v:.1f}".rstrip('0').rstrip('.')

def poly(pts):
    return "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"

def circle(cx, cy, r):
    # A full circle as two arcs, so it can be combined with other subpaths.
    return (f"M{f(cx - r)} {f(cy)} A{f(r)} {f(r)} 0 1 0 {f(cx + r)} {f(cy)} "
            f"A{f(r)} {f(r)} 0 1 0 {f(cx - r)} {f(cy)} Z")

def scale(pts, k, about):
    ax, ay = about
    return [(ax + (x - ax) * k, ay + (y - ay) * k) for x, y in pts]

shapes = []

# 1 solid circle
shapes.append(("circle", "Solid circle - no corners, no holes", circle(C, C, 380)))

# 2 ring
shapes.append(("ring", "Ring - one round hole", circle(C, C, 380) + " " + circle(C, C, 175)))

# 3 triangle (equilateral, point up, 760 wide)
h = 760 * math.sqrt(3) / 2
tri = [(C, C - h / 2), (C + 380, C + h / 2), (C - 380, C + h / 2)]
shapes.append(("triangle", "Triangle - three corners", poly(tri)))

# 4 square
sq = [(50, 50), (750, 50), (750, 750), (50, 750)]
shapes.append(("square", "Square - four corners", poly(sq)))

# 5 five-point star, inner radius 0.4 of outer for deep notches, centred on its bounding box
R, r = 380, 380 * 0.4
top, bottom = R, R * math.cos(math.radians(36))
cy = C + (top - bottom) / 2
star = []
for i in range(10):
    rad = R if i % 2 == 0 else r
    a = math.radians(-90 + i * 36)
    star.append((C + rad * math.cos(a), cy + rad * math.sin(a)))
shapes.append(("star", "Five-point star - five deep notches", poly(star)))

# 6 plus / cross, arms a third of the width
a, b = 20 + 760 / 3, 20 + 2 * 760 / 3
plus = [(a, 20), (b, 20), (b, a), (780, a), (780, b), (b, b), (b, 780), (a, 780),
        (a, b), (20, b), (20, a), (a, a)]
shapes.append(("plus", "Plus - four arms, twelve corners", poly(plus)))

# 7 crescent: big disc with an offset disc bitten out of it, opening up and right
r1, (x2, y2), r2 = 380, (C + 150, C - 110), 300
dx, dy = x2 - C, y2 - C
d = math.hypot(dx, dy)
l = (r1 ** 2 - r2 ** 2 + d ** 2) / (2 * d)
hh = math.sqrt(r1 ** 2 - l ** 2)
mx, my = C + dx * l / d, C + dy * l / d
p1 = (mx + hh * dy / d, my - hh * dx / d)
p2 = (mx - hh * dy / d, my + hh * dx / d)
cres = (f"M{f(p1[0])} {f(p1[1])} A{r1} {r1} 0 1 0 {f(p2[0])} {f(p2[1])} "
        f"A{r2} {r2} 0 1 1 {f(p1[0])} {f(p1[1])} Z")
shapes.append(("crescent", "Crescent - one wide curved notch", cres))

# 8 figure eight: two overlapping discs, one hole in each
ro, rh, c1, c2 = 200, 88, 220, 580
half = math.sqrt(ro ** 2 - ((c2 - c1) / 2) ** 2)
xl, xr = C - half, C + half
eight = (f"M{f(xl)} {C} A{ro} {ro} 0 1 1 {f(xr)} {C} A{ro} {ro} 0 1 1 {f(xl)} {C} Z "
         + circle(C, c1, rh) + " " + circle(C, c2, rh))
shapes.append(("eight", "Figure eight - two holes", eight))

# 9 heart
heart = ("M400 745 C150 575 20 435 20 280 C20 145 120 55 235 55 C315 55 370 100 400 165 "
         "C430 100 485 55 565 55 C680 55 780 145 780 280 C780 435 650 575 400 745 Z")
shapes.append(("heart", "Heart - one notch, one point", heart))

# 10 arrow pointing right
arrow = [(20, 290), (430, 290), (430, 70), (780, 400), (430, 730), (430, 510), (20, 510)]
shapes.append(("arrow", "Arrow - lopsided, points one way", poly(arrow)))

# 11 triangle with a triangular hole, scaled 0.42 about the centroid
cent = (sum(p[0] for p in tri) / 3, sum(p[1] for p in tri) / 3)
shapes.append(("triangle-hole", "Triangle with a hole - three corners, one hole",
               poly(tri) + " " + poly(scale(tri, 0.42, cent))))

# 12 square with a square hole
shapes.append(("square-hole", "Square with a hole - four corners, one hole",
               poly(sq) + " " + poly(scale(sq, 0.42, (C, C)))))

for i, (name, desc, d) in enumerate(shapes, 1):
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="80mm" height="80mm" viewBox="0 0 800 800">
  <title>Shape {i}: {desc}</title>
  <!-- Tales from the Stars card shape {i}. Canvas 8 x 8 cm (1 unit = 0.1 mm);
       the shape stays inside 7.6 x 7.6 cm. Solid fill, no strokes: holes are real
       cut-outs (evenodd), so it prints and cuts correctly and reads as a hole to a
       camera whatever colour the card is. -->
  <path d="{d}" fill="#000" fill-rule="evenodd"/>
</svg>
'''
    with open(os.path.join(OUT, f"{i:02d}-{name}.svg"), "w") as fh:
        fh.write(svg)
print("\n".join(sorted(os.listdir(OUT))))
