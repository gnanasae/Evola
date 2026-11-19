"""Render Evola's fixed vector brand at browser and install-icon sizes."""
from pathlib import Path
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]/'src'
BG='#126B46'; LEAF='#C9F2DC'; STEM='#F3FFF8'
svg='''<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#126B46"/><g transform="translate(96 96) scale(5)" stroke="#F3FFF8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M31 52V29M23 52H39" fill="none"/><path d="M31 32C19 32 13 25 14 17C25 17 31 23 31 32Z" fill="#C9F2DC"/><path d="M31 36C49 35 56 24 54 11C39 11 30 20 31 36Z" fill="#C9F2DC"/></g></svg>'''
(ROOT/'evola-logo.svg').write_text(svg,encoding='utf-8')
S=4
im=Image.new('RGB',(512*S,512*S),BG);draw=ImageDraw.Draw(im)
def pt(p):return ((96+p[0]*5)*S,(96+p[1]*5)*S)
def curve(a,b,c,d):
 return [tuple((1-t)**3*a[j]+3*(1-t)**2*t*b[j]+3*(1-t)*t*t*c[j]+t**3*d[j] for j in range(2)) for t in [i/80 for i in range(81)]]
def leaf(a,b,c,d,e,f,g):
 points=curve(a,b,c,d)+curve(d,e,f,g)[1:]
 coords=[pt(p) for p in points]
 draw.polygon(coords,fill=LEAF);draw.line(coords+[coords[0]],fill=STEM,width=16*S,joint='curve')
for a,b in [((31,52),(31,29)),((23,52),(39,52))]:
 draw.line([pt(a),pt(b)],fill=STEM,width=16*S)
 for p in [a,b]:
  x,y=pt(p);r=8*S;draw.ellipse((x-r,y-r,x+r,y+r),fill=STEM)
leaf((31,32),(19,32),(13,25),(14,17),(25,17),(31,23),(31,32))
leaf((31,36),(49,35),(56,24),(54,11),(39,11),(30,20),(31,36))
for size in [16,32,48,192,512]:im.resize((size,size),Image.Resampling.LANCZOS).save(ROOT/'icons'/f'icon-{size}.png')
im.resize((180,180),Image.Resampling.LANCZOS).save(ROOT/'icons'/'apple-touch-icon.png')
im.resize((256,256),Image.Resampling.LANCZOS).save(ROOT/'favicon.ico',sizes=[(16,16),(32,32),(48,48)])
