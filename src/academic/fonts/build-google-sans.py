"""Makes the Google Sans files of this folder from the variable fonts.

Usage: python build-google-sans.py <folder with the four source TTFs> <output folder>
Needs fontTools and brotli. Sources and hashes: README.md.

Static instances, not the variable fonts: Chromium's PDF writer embeds a
variable font as Type 3 (no hinting, poor rendering in some readers).
"""
import sys
from pathlib import Path
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

# Latin, Greek, Cyrillic, punctuation, currency, and the symbols people type
# in notes (arrows, operators, shapes); kept only where the font has them.
RANGES = [
    (0x20, 0x7E), (0xA0, 0x24F), (0x2B0, 0x2FF), (0x300, 0x36F), (0x370, 0x3FF),
    (0x400, 0x52F), (0x1E00, 0x1EFF), (0x2000, 0x206F), (0x2070, 0x209F), (0x20A0, 0x20CF),
    (0x2100, 0x214F), (0x2150, 0x218F), (0x2190, 0x21FF), (0x2200, 0x22FF), (0x25A0, 0x25FF),
    (0x2713, 0x2717), (0xFB00, 0xFB06),
]
# opsz 17: the text cut. GRAD 0: the default grade.
JOBS = [
    ("GoogleSans.ttf", "google-sans-regular", {"opsz": 17, "GRAD": 0, "wght": 400}),
    ("GoogleSans.ttf", "google-sans-bold", {"opsz": 17, "GRAD": 0, "wght": 700}),
    ("GoogleSans-Italic.ttf", "google-sans-italic", {"opsz": 17, "GRAD": 0, "wght": 400}),
    ("GoogleSans-Italic.ttf", "google-sans-bolditalic", {"opsz": 17, "GRAD": 0, "wght": 700}),
    ("Code.ttf", "google-sans-code-regular", {"wght": 400}),
    ("Code.ttf", "google-sans-code-bold", {"wght": 700}),
]

src, out = Path(sys.argv[1]), Path(sys.argv[2])
for source, name, axes in JOBS:
    font = instantiateVariableFont(TTFont(src / source), axes, updateFontNames=True)
    opts = Options()
    opts.flavor = "woff2"
    opts.layout_features = [*opts.layout_features, "tnum", "case"]
    opts.name_IDs = ["*"]  # copyright and licence stay in the file
    opts.notdef_outline = True
    opts.hinting = False
    sub = Subsetter(opts)
    sub.populate(unicodes=[c for a, b in RANGES for c in range(a, b + 1)])
    sub.subset(font)
    font.flavor = "woff2"
    font.save(out / f"{name}.woff2")
    print(name, (out / f"{name}.woff2").stat().st_size, len(font.getBestCmap()), font["name"].getDebugName(6),
          font["hhea"].ascent, font["hhea"].descent, font["hhea"].lineGap, font["head"].unitsPerEm)
