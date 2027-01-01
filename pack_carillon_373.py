"""Pack models only; symbol rotation, hints and answers remain in the UI engine."""
import json,base64
from pathlib import Path
from PIL import Image
p=Path('candidate-373/game.js');s=p.read_text();assets={}
for key in ('old','restored','disc'):
 src=Path('assets-373')/(key+'.png');im=Image.open(src).convert('RGBA')
 if key!='disc':
  bbox=im.getchannel('A').getbbox();im=im.crop(bbox);w,h=im.size; canvas=Image.new('RGBA',(w+24,h+24));canvas.paste(im,(12,12));im=canvas
 im.thumbnail((300,300));dst=src.with_suffix('.webp');im.save(dst,'WEBP',quality=86,method=6);assets[key]='data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode();print(key,dst.stat().st_size)
i=s.index('function carillonArtLegacy(');p.write_text(s[:i]+'const CARILLON_ART_373='+json.dumps(assets,separators=(',',':'))+';\n'+s[i:])
