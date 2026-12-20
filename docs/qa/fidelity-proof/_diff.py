import os

from PIL import Image, ImageChops

base = os.path.dirname(os.path.abspath(__file__))
pairs = [
    "dashboard_dark",
    "dashboard_light",
    "editor_dark",
    "editor_light",
    "editor_lanes_dark",
    "editor_lanes_light",
    "export_dark",
    "export_light",
]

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
# feat/editor-percue literal-ported the panel into Gaya/Efek/Transform tabs
# with inline Teks/Posisi/Pembicara groups (see PropertiesPanel.tsx), closing
# the structural gap this mask used to paper over. The tab/section chrome is
# now comparable and stays scored; only the live VALUES inside it (font-size
# number, selected speaker chip, cue-specific color swatches) are still
# per-run content like the cue text and timeline are, so that inner strip
# keeps a (narrower) mask.
EDITOR_MASK = [
    (0, 0, 430, 50),  # breadcrumb project name (real project)
    (0, 128, 263, 900),  # cue list body (real transcript)
    (263, 140, 1133, 900),  # preview canvas + timeline (real video/cues)
    (1133, 280, 1440, 900),  # properties panel field VALUES (content, not style) — tab/section chrome above this is now scored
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
    "editor_lanes_dark": EDITOR_MASK,
    "editor_lanes_light": EDITOR_MASK,
    "export_dark": EXPORT_MASK,
    "export_light": EXPORT_MASK,
}
# Dedicated, unmasked crop over just the properties-panel column, reported
# separately for editor_dark/editor_light only — this is the exact region
# this round changed, so it's the one number that directly proves the panel
# itself got closer to (or further from) the artifact, independent of the
# STYLING-ONLY score above (which still excludes live field values).
PANEL_BOX = (1133, 0, 1440, 900)
# Mode B (lanes) timeline strip only, for the editor_lanes_* pairs — below the
# preview (previewHeight default 320px + the 4px ResizeHandle, starting at the
# editor content area's y=140 top per EDITOR_MASK) to the bottom of the viewport.
TIMELINE_BOX = (263, 464, 1133, 900)


def in_mask(x, y, rects):
    for (x0, y0, x1, y1) in rects:
        if x0 <= x < x1 and y0 <= y < y1:
            return True
    return False


def score(A2, B2, w, h, rects):
    diff = ImageChops.difference(A2, B2)
    dpx = diff.load()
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
            if m > 24:
                bad_all += 1
            if m > 8:
                mild_all += 1
            if not in_mask(x, y, rects):
                n_scored += 1
                sum_scored += r + g + b
                if m > 24:
                    bad_scored += 1
                if m > 8:
                    mild_scored += 1
    return n_all, bad_all, mild_all, sum_all, n_scored, bad_scored, mild_scored, sum_scored


for name in pairs:
    pa, pb = f"{base}/{name}_app.png", f"{base}/{name}_artifact.png"
    if not (os.path.exists(pa) and os.path.exists(pb)):
        print(f"{name}: MISSING")
        continue
    A = Image.open(pa).convert("RGB")
    B = Image.open(pb).convert("RGB")
    w = min(A.width, B.width)
    h = min(A.height, B.height)
    A2 = A.crop((0, 0, w, h))
    B2 = B.crop((0, 0, w, h))
    rects = MASKS.get(name, [])
    n_all, bad_all, mild_all, sum_all, n_scored, bad_scored, mild_scored, sum_scored = score(A2, B2, w, h, rects)
    masked_pct = 100 * (1 - n_scored / n_all)
    print(
        f"{name}: crop {w}x{h} | FULL beda jelas(>24): {bad_all/n_all*100:.2f}% mean {sum_all/(n_all*3):.2f}/255 "
        f"|| STYLING-ONLY ({masked_pct:.0f}% masked as content) beda jelas(>24): {bad_scored/n_scored*100:.2f}% | "
        f"beda halus(>8): {mild_scored/n_scored*100:.2f}% | mean: {sum_scored/(n_scored*3):.2f}/255"
    )
    if name.startswith("editor_lanes"):
        tw, th = TIMELINE_BOX[2] - TIMELINE_BOX[0], TIMELINE_BOX[3] - TIMELINE_BOX[1]
        At = A2.crop(TIMELINE_BOX)
        Bt = B2.crop(TIMELINE_BOX)
        n3, bad3, mild3, sum3, *_ = score(At, Bt, tw, th, [])
        print(
            f"  timeline region only ({tw}x{th}, unmasked): beda jelas(>24): {bad3/n3*100:.2f}% | "
            f"beda halus(>8): {mild3/n3*100:.2f}% | mean: {sum3/(n3*3):.2f}/255"
        )
    elif name.startswith("editor_"):
        pw, ph = PANEL_BOX[2] - PANEL_BOX[0], PANEL_BOX[3] - PANEL_BOX[1]
        Ap = A2.crop(PANEL_BOX)
        Bp = B2.crop(PANEL_BOX)
        n2, bad2, mild2, sum2, *_ = score(Ap, Bp, pw, ph, [])
        print(
            f"  properties-panel column only ({pw}x{ph}, unmasked): beda jelas(>24): {bad2/n2*100:.2f}% | "
            f"beda halus(>8): {mild2/n2*100:.2f}% | mean: {sum2/(n2*3):.2f}/255"
        )
