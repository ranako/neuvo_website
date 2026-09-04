"""Compare the silhouette taper profile of a capture against the reference.

Both are expressed as half-height / R against distance from the bulb centre in
units of R, so the two are directly comparable regardless of capture scale.
"""
import sys
from PIL import Image

REF_K = 524.0 / 512.5

DS = (0.0, 0.4, 0.7, 1.0, 1.3, 1.6, 2.0, 2.6)


def profile(path, y0, y1, xlo, xhi, th=110):
    im = Image.open(path).convert('RGB')
    px = im.load()

    def run(x):
        n = 0
        for y in range(y0, y1):
            if all(c < th for c in px[x, y][:3]):
                n += 1
        return n

    lx = max(range(xlo, xhi), key=run)
    R = run(lx) / 2.0
    out = []
    for d in DS:
        x = int(lx + d * R)
        if x >= xhi:
            break
        out.append(round(run(x) / 2.0 / R, 2))
    return lx, R, out


ref = profile('animation_match_loop_pack/reference_100ms/02.80.jpg', 460, 770, 250, 863)
# our capture: graph at x=16 y=72, 1.07847 px per canvas unit -> centre x
CX = int(16 + 720 * 1.07847)
CY = int(72 + 350 * 1.07847)
cur = profile(sys.argv[1], CY - 170, CY + 170, CX - 700, CX)

print('%-6s %8s %8s' % ('d/R', 'CURRENT', 'REF'))
for i, d in enumerate(DS):
    c = cur[2][i] if i < len(cur[2]) else None
    r = ref[2][i] if i < len(ref[2]) else None
    print('%-6.1f %8s %8s' % (d, c, r))
print('R: current %.1f px, reference %.1f px' % (cur[1], ref[1]))
