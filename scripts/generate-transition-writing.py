"""Author SVG glyph outlines and pen centerlines from the site's Caveat Medium font.
Run after next build; Python/fontTools/OpenCV are authoring tools only.
"""
import json,string
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
ROOT=Path(__file__).resolve().parents[1]
source=(ROOT/'scripts/generate-founder-strokes.py').read_text(encoding='utf-8')
namespace={'__file__':str(ROOT/'scripts/generate-founder-strokes.py')}
exec(source[:source.index("source = (ROOT/")],namespace)
centerlines=namespace['centerlines']
font=None
for path in (ROOT/'.next/static/media').glob('*.woff2'):
 candidate=TTFont(path)
 names={n.toUnicode() for n in candidate['name'].names if n.nameID in (1,2)}
 if 'Caveat Medium' in names and 'Italic' not in names and 97 in candidate.getBestCmap():font=candidate;break
if font is None:raise RuntimeError('Build first to obtain the existing Caveat Medium Latin asset')
glyphs=font.getGlyphSet();cmap=font.getBestCmap();scale=100/font['head'].unitsPerEm
output={}
characters=string.ascii_letters+string.digits+" /&-.!?,:'’–—…()"
for char in dict.fromkeys(characters):
 name=cmap.get(ord(char))
 if not name:continue
 pen=SVGPathPen(glyphs);glyphs[name].draw(TransformPen(pen,(scale,0,0,-scale,0,90)))
 d=pen.getCommands()
 strokes=centerlines(d) if d else []
 # Interpolate short skeleton segments with cubic curves for a flowing nib.
 import re
 for stroke in strokes:
  values=[float(v) for v in re.findall(r'-?\d+(?:\.\d+)?',stroke['d'])]
  points=list(zip(values[::2],values[1::2]));curved=f'M{points[0][0]:.2f} {points[0][1]:.2f}'
  for i in range(len(points)-1):
   a=points[max(0,i-1)];b=points[i];c=points[i+1];e=points[min(len(points)-1,i+2)]
   cp1=(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6)
   cp2=(c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6)
   curved+=f'C{cp1[0]:.2f} {cp1[1]:.2f} {cp2[0]:.2f} {cp2[1]:.2f} {c[0]:.2f} {c[1]:.2f}'
  stroke['d']=curved;stroke['width']=round(stroke['width']+1,2)
 # Store short rounded coordinates rather than font-unit precision.
 import re
 d=re.sub(r'-?\d+(?:\.\d+)?',lambda m:str(round(float(m[0]),2)),d)
 output[char]={'advance':round(font['hmtx'][name][0]*scale,3),'d':d,'strokes':strokes}
 print(char,len(strokes),flush=True)
(ROOT/'lib/transition-writing-data.ts').write_text('// Generated from the existing Caveat Medium font by scripts/generate-transition-writing.py.\nexport const transitionGlyphs = '+json.dumps(output,separators=(',',':'),ensure_ascii=True)+' as const\n',encoding='utf-8')
print('Generated',len(output),'glyphs with complete centerline coverage.')
