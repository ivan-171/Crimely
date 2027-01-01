from pathlib import Path
from PIL import Image
import base64,io,json,re,shutil
p=Path('candidate-353');p.mkdir(exist_ok=True)
for f in Path('.').glob('*'):
 if f.is_file() and f.suffix in ['.js','.mjs','.css','.json','.html','.md','.webmanifest','.svg'] and not f.name.startswith(('preview','baseline','mobile-test')):
  shutil.copy2(f,p/f.name)
def uri(k):
 im=Image.open('assets-353/'+k+'.png').convert('RGB');assert im.size==(960,472)
 b=io.BytesIO();im.save(b,'WEBP',quality=92,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
rooms={k:uri(k) for base in ['cafe','post','archive','garden','clock'] for k in [base,base+'-restored']}
station={str(i):uri('station-'+str(i)) for i in range(3)}
assert len(set(rooms.values()))==10 and len(set(station.values()))==3
g=p/'game.js';s=g.read_text();i=s.index('function villageInterior(p){')
s=s[:i]+'const INTERIOR_3D_353='+json.dumps(rooms,separators=(',',':'))+';\nconst STATION_3D_353='+json.dumps(station,separators=(',',':'))+';\n'+s[i:]
a=s.index(' const plant=',s.index('function villageInterior(p){'));b=s.index('${p.railRestored?',a);end=s.index('\n}',b)
overlay=s[b:end]
s=s[:a]+''' const key=p.id+(p.restored?'-restored':'');
 return `<svg class="village-room-art" viewBox="0 0 640 315" role="img" aria-label="Interior ilustrado de ${esc(p.name)}"><image href="${INTERIOR_3D_353[key]}" width="640" height="315" preserveAspectRatio="none"/>'''+overlay+s[end:]
# Use new 3D stage art and keep a small animated steam plume once the train is unlocked.
a=s.index('function stationInterior(stage){');b=s.index('\n}',a)+2
s=s[:a]+'''function stationInterior(stage){
 const key=String(stage===2?2:stage===1?1:0);
 return `<svg class="village-room-art station-scene" viewBox="0 0 640 315" role="img" aria-label="Andén ilustrado de Bramblewick ${stage===2?'con tren histórico':'en preparación'}"><image href="${STATION_3D_353[key]}" width="640" height="315" preserveAspectRatio="none"/>${stage===2?'<g transform="translate(497 130)"><g class="station-steam-353" fill="#f3ead1" opacity=".55"><ellipse cx="0" cy="0" rx="8" ry="5"/><ellipse cx="5" cy="-12" rx="10" ry="6"/><ellipse cx="13" cy="-23" rx="13" ry="8"/></g></g>':''}<rect width="640" height="315" class="village-night-shade" fill="#354661" pointer-events="none"/></svg>`;
}'''+s[b:]
g.write_text(s)
css=p/'styles.css';s=css.read_text()+'''
/* 3.5.3: day-to-night wash lives above a realistically rendered village set. */
.station-steam-353{animation:station-drift-353 4s ease-in-out infinite alternate;transform-origin:0 0}
@keyframes station-drift-353{from{transform:translate(0,0);opacity:.65}to{transform:translate(10px,-10px);opacity:.22}}
@media(prefers-reduced-motion:reduce){.station-steam-353{animation:none}}
[data-quiet-motion=true] .station-steam-353{animation:none}
.village-person strong,.village-object span{background:#453726;color:#fff4da;border-color:#d6bf94}
''';css.write_text(s)
for f in ['engine.js','index.html','sw.js','package.json']:
 q=p/f;s=q.read_text().replace('3.5.2','3.5.3').replace('v=352','v=353');q.write_text(s)
