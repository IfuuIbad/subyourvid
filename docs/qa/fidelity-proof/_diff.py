
from PIL import Image, ImageChops
import os
base = "F:/projects/subyourvid/docs/qa/fidelity-proof"
pairs = ["dashboard_dark", "dashboard_light", "editor_dark", "editor_light", "export_dark", "export_light"]

# Rectangles (x0, y0, x1, y1) in the shared 1440x900 crop that hold per-run
# CONTENT (project names/thumbnails/cue text/timeline/preset-panel state) that
# is guaranteed to differ between the static artifact mockup and a live app
# capture, rather than styling. Excluded from the scored diff; documented in
# parity-table.md. Everything NOT covered by a rectangle below (chrome: top
# bar, nav rail, section headers, static instructional copy, dialog shell) is
# still scored.
DASHBOARD_MASK = [
    (215, 56, 1440, 900),  # project grid + filters (real project data)
    (0, 170, 215, 900),  # model list + storage meter (real local state)
    (950, 0, 1440, 56),  # device/GPU pill + everything right of it (shifts with the pill's real, variable-length hardware string)
    (180, 56, 215, 80),  # project-count badge (real count)
]
EDITOR_MASK = [
    (0, 0, 430, 50),  # breadcrumb project name (real project)
    (0, 128, 263, 900),  # cue list body (real transcript)
    (263, 140, 1133, 900),  # preview canvas + timeline (real video/cues)
    (1133, 130, 1440, 900),  # properties panel fields (documented preset-vs-direct-edit gap)
]
# The export dialog is a centered flex modal whose box size tracks its own
# content, and the app dialog (max-w-lg, pre-existing, not changed this round)
# is narrower than the mockup's — so the two dialogs don't share the same
# left/top edge. Row-for-row alignment inside is NOT meaningful; this mask
# only drops the page chrome outside the union of both dialogs' boxes so the
# score isn't dominated by "real app UI vs mockup background" noise.
EXPORT_MASK = [
    (0, 0, 1440, 68),
    (0, 840, 1440, 900),
    (0, 68, 399, 840),
    (1041, 68, 1440, 840),
]
MASKS = {
    "dashboard_dark": DASHBOARD_MASK,
    "dashboard_light": DASHBOARD_MASK,
    "editor_dark": EDITOR_MASK,
    "editor_light": EDITOR_MASK,
    "export_dark": EXPORT_MASK,
    "export_light": EXPORT_MASK,
}

def in_mask(x, y, rects):
    for (x0, y0, x1, y1) in rects:
        if x0 <= x < x1 and y0 <= y < y1:
            return True
    return False

for name in pairs:
    pa, pb = f"{base}/{name}_app.png", f"{base}/{name}_artifact.png"
    if not (os.path.exists(pa) and os.path.exists(pb)):
        print(f"{name}: MISSING"); continue
    A = Image.open(pa).convert("RGB"); B = Image.open(pb).convert("RGB")
    w = min(A.width, B.width); h = min(A.height, B.height)
    A2 = A.crop((0, 0, w, h)); B2 = B.crop((0, 0, w, h))
    diff = ImageChops.difference(A2, B2)
    dpx = diff.load()
    rects = MASKS.get(name, [])
    n_all = bad_all = mild_all = 0
    sum_all = 0
    n_scored = bad_scored = mild_scored = 0
    sum_scored = 0
    for y in range(h):
        for x in range(w):
            r, g, b = dpx[x, y]
            m = max(r, g, b)
            n_all += 1
            sum_all += r + g + b
            if m > 24: bad_all += 1
            if m > 8: mild_all += 1
            if not in_mask(x, y, rects):
                n_scored += 1
                sum_scored += r + g + b
                if m > 24: bad_scored += 1
                if m > 8: mild_scored += 1
    masked_pct = 100 * (1 - n_scored / n_all)
    print(
        f"{name}: crop {w}x{h} | FULL beda jelas(>24): {bad_all/n_all*100:.2f}% mean {sum_all/(n_all*3):.2f}/255 "
        f"|| STYLING-ONLY ({masked_pct:.0f}% masked as content) beda jelas(>24): {bad_scored/n_scored*100:.2f}% | "
        f"beda halus(>8): {mild_scored/n_scored*100:.2f}% | mean: {sum_scored/(n_scored*3):.2f}/255"
    )
