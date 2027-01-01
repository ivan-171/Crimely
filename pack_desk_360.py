from pathlib import Path
from PIL import Image
import io,base64,json
p=Path('candidate-360')
assets={}
for k in ['desk','dossiers']:
 im=Image.open(Path('assets-360')/(k+'.png')).convert('RGBA' if k=='dossiers' else 'RGB')
 if k=='dossiers':
  box=im.getbbox();assert box and box[0]>0 and box[1]>0 and box[2]<im.width and box[3]<im.height
  im=im.crop(box);im.thumbnail((204,156),Image.Resampling.LANCZOS);bg=Image.new('RGBA',(230,180));bg.alpha_composite(im,((230-im.width)//2,(180-im.height)//2));im=bg
 else:im.thumbnail((920,320),Image.Resampling.LANCZOS)
 b=io.BytesIO();im.save(b,format='WEBP',quality=84,method=6);assets[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode();print(k,len(b.getvalue()))
g=p/'game.js';s=g.read_text();i=s.index('function investigationDeskArt(');j=s.index('function renderCase()',i);a=s[i:j]
a=a.replace('class="intake-objects"','class="intake-objects desk-scene-360" style="--desk-image:url(\'${DESK_ART_360.desk}\')"')
k=a.index('<button class="desk-object people-object"');l=a.index('<svg',k);r=a.index('</svg>',l)+6
a=a[:l]+'''<svg viewBox="0 0 230 180" aria-hidden="true"><image href="${DESK_ART_360.dossiers}" width="230" height="180"/></svg>'''+a[r:]
s=s[:i]+'const DESK_ART_360='+json.dumps(assets,separators=(',',':'))+';\n'+a+s[j:];g.write_text(s)
for n in ['engine.js','index.html','sw.js','package.json']:
 f=p/n;s=f.read_text().replace('3.5.9','3.6.0').replace('?v=359','?v=360');f.write_text(s)
f=p/'styles.css';s=f.read_text();s+='''
/* 3.6.0: the three tools share a physical leather writing desk, not separate cards. */
.investigation-intake{background:#eee9df;padding:10px 8px 7px;border:1px solid #cbbba6;box-shadow:none}
.intake-case-top .eyebrow,.intake-case-top small,.desk-location-caption{color:#4d4339}
.desk-scene-360{background-image:var(--desk-image);background-repeat:no-repeat;background-size:100% 63px;background-position:top center;gap:4px;padding-top:5px}
.desk-scene-360 .desk-object{background:transparent;border:0;border-bottom:1px solid #bcae9c;box-shadow:none;justify-content:flex-start;align-items:center;padding:1px 3px 4px;gap:2px;min-height:89px;color:#24364b;min-width:0}
.desk-scene-360 .desk-object svg,.desk-scene-360 .desk-object .evidence-art{width:63px;height:53px;filter:drop-shadow(0 2px 2px #17202e88)}
.desk-scene-360 .desk-object strong{margin-top:5px;font:700 12px/1.1 Georgia,serif}
.desk-scene-360 .desk-object small{font-size:10px;color:#514b42}
.desk-scene-360 .desk-object:hover{background:#f7ecdb55}
.desk-scene-360 .desk-object:focus-visible{outline:2px solid #7d302e;outline-offset:2px;background:#fff2d555}
@media(min-width:880px){.desk-scene-360{background-size:100% 84px;padding-top:6px}.desk-scene-360 .desk-object{min-height:115px}.desk-scene-360 .desk-object svg,.desk-scene-360 .desk-object .evidence-art{height:72px;width:92px}.desk-scene-360 .desk-object strong{font-size:16px}.desk-scene-360 .desk-object small{font-size:12px}}
@media(max-width:620px){.desk-scene-360{background-size:100% 57px;padding-top:4px}.desk-scene-360 .desk-object{min-height:84px}.desk-scene-360 .desk-object svg,.desk-scene-360 .desk-object .evidence-art{width:58px;height:48px}.desk-scene-360 .desk-object strong{font-size:12px;margin-top:5px}.desk-scene-360 .desk-object small{font-size:9px}}
''';f.write_text(s)
