"""Generate the soft, rounded set of 12 card shapes as SVG.

Usage: python3 tools/make_soft_shapes.py assets/cards/soft-shapes

Each file is an 8 x 8 cm canvas (1 unit = 0.1 mm). Every shape is scaled so its
larger side is exactly 7.6 cm and centred, leaving at least 2 mm clear all round.
Solid fill, holes as real cut-outs (evenodd), no strokes.

The twelve are told apart by structure rather than detail, so a camera can still
separate them when the card is small, tilted or blurred: how many lobes, round or
sharp points, straight or curved sides, and 0, 1 or 2 holes.

Also writes two A3 sheets beside the folder: one in black for printing and cutting,
and one in colour to show the set as a design.
"""
import math, os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
TAU = math.pi * 2
N = 720  # points per smooth outline


def polar(rf, n=N, rot=0.0):
    return [(rf(t) * math.cos(t + rot), rf(t) * math.sin(t + rot))
            for t in (i * TAU / n for i in range(n))]


def circle(cx, cy, r, n=180):
    return [(cx + r * math.cos(t), cy + r * math.sin(t)) for t in (i * TAU / n for i in range(n))]


def arc(cx, cy, r, a0, a1, n=90):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n))
            for i in range(n + 1)]


def superellipse(p, n=N):
    pts = []
    for i in range(n):
        t = i * TAU / n
        c, s = math.cos(t), math.sin(t)
        pts.append((math.copysign(abs(c) ** (2 / p), c), math.copysign(abs(s) ** (2 / p), s)))
    return pts


# ---------------------------------------------------------------- the shapes ---

def clover():       # four round petals on the diagonals, pinched deep between
    return [polar(lambda t: 0.3 + 0.7 * abs(math.cos(2 * t)) ** 0.75, rot=math.pi / 4)]


def squircle():     # a square gone soft
    return [superellipse(4.2)]


def scallop():      # ten small round bumps around a disc
    return [polar(lambda t: 0.86 + 0.14 * abs(math.cos(5 * t)) ** 0.6)]


def peanut():       # Cassini oval: two lobes and a waist
    a, b = 1.0, 1.15
    def r(t):
        return math.sqrt(a * a * math.cos(2 * t) + math.sqrt(b ** 4 - a ** 4 * math.sin(2 * t) ** 2))
    return [polar(r)]


def arch():         # upside-down U with round feet
    R, r, L = 1.0, 0.45, 0.55
    cap = (R - r) / 2
    pts = arc(0, 0, R, math.pi, TAU)                       # outer, left over the top to right
    pts += [(R, L)]
    pts += arc((R + r) / 2, L, cap, 0, math.pi)            # right foot
    pts += [(r, 0)]
    pts += arc(0, 0, r, TAU, math.pi)                      # inner, back over the top
    pts += [(-r, L)]
    pts += arc(-(R + r) / 2, L, cap, 0, math.pi)           # left foot
    return [pts]


def burst():        # eight sharp points
    pts = []
    for i in range(16):
        rr = 1.0 if i % 2 == 0 else 0.46
        t = -math.pi / 2 + i * TAU / 16
        pts.append((rr * math.cos(t), rr * math.sin(t)))
    return [pts]


def wavy_ring():    # a scalloped disc with one big round hole
    outer = polar(lambda t: 0.88 + 0.12 * abs(math.cos(4 * t)) ** 0.6)
    return [outer, circle(0, 0, 0.42)]


def hourglass():    # flat top and bottom, sides curving in
    H, W, pinch, n = 1.0, 0.78, 0.4, 120
    def w(y):
        return W - pinch * (1 - (y / H) ** 2)
    right = [(w(-H + 2 * H * i / n), -H + 2 * H * i / n) for i in range(n + 1)]
    left = [(-x, y) for x, y in reversed(right)]
    return [right + left]


def sparkle():      # four points, curved-in sides
    return [superellipse(0.62)]


def trefoil():      # three soft lobes, one pointing up
    return [polar(lambda t: 0.72 + 0.28 * math.cos(3 * t), rot=-math.pi / 2)]


def cloud():        # flat base with soft corners, three round bumps on top
    bumps = [(0.6, 0.05, 0.4), (0.0, -0.15, 0.55), (-0.6, 0.05, 0.4)]  # cx, cy, r
    def top(x):
        ys = [cy - math.sqrt(r * r - (x - cx) ** 2) for cx, cy, r in bumps if abs(x - cx) <= r]
        return min(ys)
    pts = [(-0.9, 0.35), (0.9, 0.35)]
    pts += arc(0.9, 0.25, 0.1, math.pi / 2, 0, 20)          # bottom-right corner
    pts += [(1.0 - 2.0 * i / 400, top(1.0 - 2.0 * i / 400)) for i in range(401)]
    pts += arc(-0.9, 0.25, 0.1, math.pi, math.pi / 2, 20)   # bottom-left corner
    return [pts]


def button():       # a soft round button with two holes
    body = polar(lambda t: 1.0)
    return [body, circle(-0.36, 0, 0.2), circle(0.36, 0, 0.2)]


SHAPES = [
    ('clover', 'Clover - four round petals', clover),
    ('squircle', 'Squircle - a soft square', squircle),
    ('scallop', 'Scallop - ten small bumps', scallop),
    ('peanut', 'Peanut - two lobes and a waist', peanut),
    ('arch', 'Arch - an upside-down U', arch),
    ('burst', 'Burst - eight sharp points', burst),
    ('wavy-ring', 'Wavy ring - one hole', wavy_ring),
    ('hourglass', 'Hourglass - curved-in sides', hourglass),
    ('sparkle', 'Sparkle - four points, curved sides', sparkle),
    ('trefoil', 'Trefoil - three soft lobes', trefoil),
    ('cloud', 'Cloud - flat base, three bumps', cloud),
    ('button', 'Button - two holes', button),
]


def fit(subpaths, box=760, centre=400):
    xs = [x for sp in subpaths for x, _ in sp]
    ys = [y for sp in subpaths for _, y in sp]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    k = box / max(w, h)
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    return [[(centre + (x - cx) * k, centre + (y - cy) * k) for x, y in sp] for sp in subpaths]


def to_d(subpaths):
    out = []
    for sp in subpaths:
        out.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in sp) + ' Z')
    return ' '.join(out)


paths = []
for i, (name, desc, fn) in enumerate(SHAPES, 1):
    d = to_d(fit(fn()))
    paths.append((i, name, desc, d))
    with open(os.path.join(OUT, f'{i:02d}-{name}.svg'), 'w') as fh:
        fh.write(f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="80mm" height="80mm" viewBox="0 0 800 800">
  <title>Soft shape {i}: {desc}</title>
  <!-- Tales from the Stars card shape {i}, soft set. Canvas 8 x 8 cm (1 unit = 0.1 mm);
       the shape's larger side is 7.6 cm. Solid fill; holes are real cut-outs. -->
  <path d="{d}" fill="#000" fill-rule="evenodd"/>
</svg>
''')

# ------------------------------------------------------------- A3 sheets ---
COLOURS = ['#D2573B', '#E3A82B', '#87A378', '#6F95A8', '#D2573B', '#23201E',
           '#B1382C', '#EDB3A3', '#87A378', '#B1382C', '#6F95A8', '#E3A82B']


def sheet(colour):
    W, H, CELL, GAP, COLS = 420, 297, 80, 15, 4
    x0 = (W - (COLS * CELL + (COLS - 1) * GAP)) / 2
    y0 = (H - (3 * CELL + 2 * GAP)) / 2 - 3
    bg = '<rect width="420" height="297" fill="#F6EEDF"/>' if colour else ''
    cells = []
    for i, name, desc, d in paths:
        x, y = x0 + (i - 1) % COLS * (CELL + GAP), y0 + (i - 1) // COLS * (CELL + GAP)
        fill = COLOURS[i - 1] if colour else '#000'
        guide = '' if colour else '<rect class="guide" width="80" height="80"/>'
        cells.append(f'''  <g id="shape-{i:02d}" transform="translate({x:g} {y:g})">
    {guide}<path transform="scale(0.1)" d="{d}" fill="{fill}" fill-rule="evenodd"/>
    <text class="label" x="40" y="85.5">{i} · {name.replace('-', ' ')}</text>
  </g>''')
    note = ('Colour version: a design preview. For printing the cards use the black sheet;'
            ' colour alone is a poor cue for a camera.' if colour else
            'Print at 100% / actual size. Dashed squares are 8 x 8 cm cutting guides.')
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 420 297">
  <title>Tales from the Stars - soft card shapes{' (colour)' if colour else ''}</title>
  <!-- A3 landscape, 1 unit = 1 mm. {note} -->
  <style>
    .guide {{ fill: none; stroke: #b5b5b5; stroke-width: 0.2; stroke-dasharray: 1.5 1.5; }}
    .label {{ font: 3.4px sans-serif; fill: {'#7a6f62' if colour else '#888'}; text-anchor: middle; }}
  </style>
  {bg}
{chr(10).join(cells)}
</svg>
'''


parent = os.path.dirname(os.path.abspath(OUT))
open(os.path.join(parent, 'all-soft-shapes-A3.svg'), 'w').write(sheet(False))
open(os.path.join(parent, 'all-soft-shapes-colour-A3.svg'), 'w').write(sheet(True))
print('\n'.join(sorted(os.listdir(OUT))))
