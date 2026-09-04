"""Build canvas-aligned CURRENT-over-REFERENCE comparison pairs.

Both images are cropped around the graph's own centre using each capture's
canvas scale, so the two are compared in graph units rather than screen pixels.
"""
import sys
from PIL import Image

REF_CX, REF_CY = 863, 604
REF_K = 512.5 / 524.0          # reference px per canvas unit
MORPH_AT_REF = 2.42            # reference time when the circles start to part

SIZE = (1240, 420)


def crop(im, cx, cy, k, halfW=620, halfH=210):
    return im.crop((int(cx - halfW * k), int(cy - halfH * k),
                    int(cx + halfW * k), int(cy + halfH * k))).resize(SIZE, Image.LANCZOS)


def pair(cur_path, rel, sx, sy, k, out):
    ref_t = MORPH_AT_REF + rel
    r = Image.open('animation_match_loop_pack/reference_100ms/%05.2f.jpg' % round(ref_t, 1)).convert('RGB')
    c = Image.open(cur_path).convert('RGB')
    rc = crop(r, REF_CX, REF_CY, REF_K)
    cc = crop(c, sx + 720 * k, sy + 350 * k, k)
    canvas = Image.new('RGB', (SIZE[0], SIZE[1] * 2 + 10), (0, 170, 0))
    canvas.paste(cc, (0, 0))
    canvas.paste(rc, (0, SIZE[1] + 10))
    canvas.save(out)
    print('%s   top=CURRENT rel %.2f   bottom=REFERENCE t %.2f' % (out, rel, ref_t))


if __name__ == '__main__':
    # pair.py <sx> <sy> <k> <rel:path> [<rel:path> ...]
    sx, sy, k = float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
    for arg in sys.argv[4:]:
        rel_s, path = arg.split('=', 1)
        rel = float(rel_s)
        pair(path, rel, sx, sy, k, path.rsplit('.', 1)[0] + '_pair.png')
