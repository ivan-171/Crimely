"""Pack the original terrain in the offline bundle; no external assets."""
import json,base64
from pathlib import Path
from PIL import Image
root=Path('candidate-372'); src=root/'game.js'; s=src.read_text()
images={}
for phase in ('day','night'):
 p=Path('assets-372')/(phase+'.png');im=Image.open(p).convert('RGB');im.thumbnail((720,495));dst=p.with_suffix('.webp');im.save(dst,'WEBP',quality=84,method=6)
 images[phase]='data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode();print(phase,dst.stat().st_size)
i=s.index('function villageMapArt371(')
part='const VILLAGE_TERRAIN_372='+json.dumps(images,separators=(',',':'))+';\n'
part+='''function villageMapArt372(phase){const img=VILLAGE_TERRAIN_372[phase==='night'?'night':'day'];return img?`<svg viewBox="0 0 640 440" class="village-ground terrain-372" aria-hidden="true" preserveAspectRatio="none"><image href="${img}" width="640" height="440" preserveAspectRatio="none"/></svg>`:'';}
'''
s=s[:i]+part+s[i:];s=s.replace('${villageMapArt371(state.phase)}','${villageMapArt372(state.phase)||villageMapArt371(state.phase)}')
src.write_text(s)
css=root/'styles.css';css.write_text(css.read_text()+'\n[data-day-phase=night] .village-ground.terrain-372{filter:none}\n')
