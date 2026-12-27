"""Tileable print textures (our own, generated): public/textures/ink.png (worn ink on shapes and letters), grain.png (whole frame)."""
import numpy as np, pathlib
from PIL import Image
from scipy.ndimage import gaussian_filter as g
O = pathlib.Path(__file__).resolve().parents[1] / 'public/textures'; r = np.random.default_rng(12); N = 768
def n(s, sy=None): a = g(r.standard_normal((N, N)), (sy or s, s), mode='wrap'); return a / a.std()
# ink: missing specks (light), fibres and soft blotches (dark), alpha = strength
speck = np.clip((n(1.1) * .75 + n(18) * .55) - 1.55, 0, 1) * 1.5
fibre = np.clip(n(9, .7) - 1.7, 0, 1) * .5 + np.clip(n(.7, 9) - 1.9, 0, 1) * .4
blot = np.clip(n(46) * .5 + n(3) * .22, 0, 1) * .085
dark = np.clip(blot + fibre * .45 + np.clip(n(.8), 0, 3) * .035, 0, 1); lum = np.where(speck > .02, 255, 0)
al = np.where(speck > .02, np.clip(speck, 0, .42), dark)
Image.fromarray(np.dstack([lum, lum, lum, al * 255]).astype(np.uint8), 'RGBA').save(O / 'ink.png')
gr = n(.75) * .8 + n(2.2) * .35
Image.fromarray(np.clip(128 + gr * 26, 0, 255).astype(np.uint8), 'L').save(O / 'grain.png')
