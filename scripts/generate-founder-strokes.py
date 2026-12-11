"""Build static pen centerlines from the existing lettering outlines.

Authoring only: Python + numpy, opencv-python and fontTools. No runtime dependency.
The outline remains the visible artwork; these paths only drive its ink masks.
"""
import json
import math
from pathlib import Path

import cv2
import numpy as np
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path

ROOT = Path(__file__).resolve().parents[1]
SCALE = 3


class FlattenPen(BasePen):
    def __init__(self):
        super().__init__(None)
        self.contours = []
        self.points = []

    def _moveTo(self, p):
        if self.points:
            self.contours.append(self.points)
        self.points = [p]

    def _lineTo(self, p):
        self.points.append(p)

    def _qCurveToOne(self, b, c):
        a = self._getCurrentPoint()
        steps = max(4, math.ceil((math.dist(a, b) + math.dist(b, c)) * SCALE / 2))
        for t in np.linspace(0, 1, steps + 1)[1:]:
            self.points.append(tuple((1-t)**2*a[i]+2*(1-t)*t*b[i]+t*t*c[i] for i in (0, 1)))

    def _curveToOne(self, b, c, d):
        a = self._getCurrentPoint()
        for t in np.linspace(0, 1, 60)[1:]:
            self.points.append(tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in (0, 1)))

    def _closePath(self):
        self.contours.append(self.points)
        self.points = []

    _endPath = _closePath


def thin(image):
    """Topology-preserving Zhang–Suen thinning, evaluated once during authoring."""
    a = image.copy().astype(np.uint8)
    while True:
        changed = False
        for phase in (0, 1):
            p = [a[:-2, 1:-1], a[:-2, 2:], a[1:-1, 2:], a[2:, 2:],
                 a[2:, 1:-1], a[2:, :-2], a[1:-1, :-2], a[:-2, :-2]]
            count = sum(p)
            transitions = sum(((p[i] == 0) & (p[(i+1) % 8] == 1)).astype(np.uint8) for i in range(8))
            if phase == 0:
                ends = (p[0]*p[2]*p[4] == 0) & (p[2]*p[4]*p[6] == 0)
            else:
                ends = (p[0]*p[2]*p[6] == 0) & (p[0]*p[4]*p[6] == 0)
            remove = (a[1:-1, 1:-1] == 1) & (count >= 2) & (count <= 6) & (transitions == 1) & ends
            if remove.any():
                a[1:-1, 1:-1][remove] = 0
                changed = True
        if not changed:
            return a


def centerlines(d):
    pen = FlattenPen()
    parse_path(d, pen)
    all_points = np.array([p for contour in pen.contours for p in contour])
    origin = np.floor(all_points.min(axis=0))-6
    size = np.ceil((all_points.max(axis=0)-origin+6)*SCALE).astype(int)
    image = np.zeros((size[1], size[0]), np.uint8)
    contours = [np.round((np.array(c)-origin)*SCALE).astype(np.int32) for c in pen.contours]
    cv2.fillPoly(image, contours, 1)
    skeleton = thin(image)
    radius = cv2.distanceTransform(image, cv2.DIST_L2, 5)
    pixels = {(int(x), int(y)) for y, x in np.argwhere(skeleton)}
    graph = {}
    for x, y in pixels:
        neighbors = []
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)):
            other = (x+dx, y+dy)
            if other not in pixels:
                continue
            # Do not shortcut a right-angle turn through an extra diagonal edge.
            if dx and dy and ((x+dx,y) in pixels or (x,y+dy) in pixels):
                continue
            neighbors.append(other)
        graph[(x,y)] = neighbors
    edges = {tuple(sorted((p,q))) for p, neighbors in graph.items() for q in neighbors}
    strokes = [[p,(p[0]+.1,p[1])] for p,neighbors in graph.items() if not neighbors]
    while edges:
        available = {p for edge in edges for p in edge}
        ends = [p for p in available if sum(tuple(sorted((p,q))) in edges for q in graph[p]) == 1]
        # Start near the top of each remaining pen stroke; crossbars and dots are separate lifts.
        start = min(ends or available, key=lambda p: (p[1],p[0]))
        chain = [start]
        current = start
        previous = None
        while True:
            options = [q for q in graph[current] if tuple(sorted((current,q))) in edges]
            if not options:
                break
            if previous is None:
                target = min(options, key=lambda p: (p[1],p[0]))
            else:
                direction = np.array(current)-previous
                target = max(options, key=lambda p: np.dot(direction,np.array(p)-current)/math.dist(p,current))
            edges.remove(tuple(sorted((current,target))))
            chain.append(target)
            previous, current = current, target
        if len(chain) > 1:
            strokes.append(chain)
    # Extremely small punctuation can have a one-pixel skeleton.
    if not strokes:
        p = min(pixels, key=lambda p:(p[1],p[0]))
        strokes = [[p,(p[0]+.1,p[1])]]
    result = []
    coverage = np.zeros_like(image)
    lines = []
    for chain in strokes:
        raw = np.array(chain,np.float32)
        simplified = cv2.approxPolyDP(raw.reshape(-1,1,2), .65, False).reshape(-1,2)
        if len(simplified) < 2:
            simplified = raw[[0,-1]]
        coords = simplified/SCALE+origin
        # A tiny allowance covers the brush outline's existing 1.1-unit edge.
        width = 2*max(radius[int(y),int(x)] for x,y in chain)/SCALE+4
        length = sum(math.dist(a,b) for a,b in zip(coords,coords[1:]))
        path = f'M{coords[0][0]:.2f} {coords[0][1]:.2f}'
        # Rounded joins keep the sampled centerline continuous without expensive SVG filters.
        path += ''.join(f'L{x:.2f} {y:.2f}' for x,y in coords[1:])
        result.append({'d':path,'width':round(float(width),2),'length':round(length,2)})
        lines.append(simplified.astype(np.int32))
        cv2.polylines(coverage,[simplified.astype(np.int32)],False,1,math.ceil(width*SCALE))
        for point in (simplified[0],simplified[-1]):
            cv2.circle(coverage,tuple(point.astype(int)),math.ceil(width*SCALE/2),1,-1)
    # Assert that completed ink masks cover the original lettering, including punctuation.
    missing = image & (1-coverage)
    if missing.any():
        # Thin corner tips can fall outside the medial radius after simplification.
        # Extend only their nearest pen stroke, retaining the original outline clip.
        distances = []
        for line in lines:
            inverse = np.ones_like(image)
            cv2.polylines(inverse,[line],False,0,1)
            distances.append(cv2.distanceTransform(inverse,cv2.DIST_L2,5))
        distances = np.stack(distances)
        nearest = distances.argmin(axis=0)
        for i, stroke in enumerate(result):
            pixels = (missing > 0) & (nearest == i)
            if pixels.any():
                stroke['width'] = round(max(stroke['width'],float(distances[i][pixels].max())*2/SCALE+2),2)
        coverage.fill(0)
        for stroke,line in zip(result,lines):
            cv2.polylines(coverage,[line],False,1,math.ceil(stroke['width']*SCALE))
            for point in (line[0],line[-1]):
                cv2.circle(coverage,tuple(point),math.ceil(stroke['width']*SCALE/2),1,-1)
        if np.any(image & (1-coverage)):
            raise ValueError('Centerline coverage incomplete')
    return result


source = (ROOT/'components/story/founder-handwriting-data.ts').read_text(encoding='utf-8')
lettering = json.loads(source[source.index('{'):source.rindex('}')+1])
output = {key:[centerlines(d) for d in value['paths']] for key,value in lettering.items()}
target = ROOT/'components/story/founder-pen-strokes.ts'
target.write_text('// Generated by scripts/generate-founder-strokes.py; masks follow the lettering centerlines.\n'
                  'export const founderPenStrokes = '+json.dumps(output,separators=(',',':'))+' as const\n',encoding='utf-8')
print(f'Generated {sum(len(s) for group in output.values() for s in group)} pen strokes; every glyph fully covered.')
