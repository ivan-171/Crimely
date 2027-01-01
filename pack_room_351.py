from pathlib import Path
from PIL import Image,ImageDraw
import base64,io,json,re,shutil
p=Path('candidate-351');p.mkdir(exist_ok=True)
for f in Path('.').glob('*'):
 if f.is_file() and f.suffix in ['.js','.mjs','.css','.json','.html','.md','.webmanifest','.svg'] and not f.name.startswith(('preview','baseline','mobile-test')):
  shutil.copy2(f,p/f.name)
def uri(im,quality=90):
 b=io.BytesIO();im.save(b,'WEBP',quality=quality,method=6,alpha_quality=100);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
art={k:uri(Image.open('assets-351/'+k+'.png').convert('RGBA' if k.startswith('chair') else 'RGB'),92) for k in ['room-day','room-night','chair-day','chair-night']}
props={};contact=Image.new('RGB',(800,480),'#ded1b5');d=ImageDraw.Draw(contact)
for i,k in enumerate(['plant','catbed','lamp','bookcase','teaset','rug','typewriter','window','fireplace','clock']):
 im=Image.open('assets-351/decor-'+k+'.png').convert('RGBA');bbox=im.getchannel('A').getbbox();print(k,bbox)
 assert bbox and min(bbox[0],bbox[1],320-bbox[2],320-bbox[3])>=1,(k,bbox)
 im=im.crop(bbox);im.thumbnail((246,246),Image.Resampling.LANCZOS);canvas=Image.new('RGBA',(im.width+8,im.height+8));canvas.alpha_composite(im,(4,4));props[k]=uri(canvas,90)
 z=canvas.copy();z.thumbnail((145,186));x=(i%5)*160;y=(i//5)*240;contact.paste(z,(x+(160-z.width)//2,y+15),z);d.text((x+10,y+205),k,fill='#38291d')
contact.save('/tmp/crimely-decor351.jpg',quality=94)
g=p/'game.js';s=g.read_text();i=s.index('function decorIcon(id)')
s=s[:i]+'const ROOM_ART_351='+json.dumps(art,separators=(',',':'))+';\nconst DECOR_ART_351='+json.dumps(props,separators=(',',':'))+';\n'+s[i:]
s=s.replace('function decorIcon(id){return `<svg class="decor-art" viewBox="0 0 100 100" aria-hidden="true">${decorArt[id]||\'\'}</svg>`;}', 'function decorIcon(id){return `<svg class="decor-art" viewBox="0 0 100 100" aria-hidden="true">${DECOR_ART_351[id]?`<image href="${DECOR_ART_351[id]}" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`:decorArt[id]||\'\'}</svg>`;}',1)
s=s.replace('plant:[12,61,15,24],catbed:[81,81,17,22],lamp:[56,48,12,20],bookcase:[8.5,33,16,42],teaset:[68,54,12,18],rug:[47,81,38,17],typewriter:[40,55,14,19],window:[50,24,28,37],fireplace:[84,54,20,40],clock:[71,16,12,20]', 'plant:[16,63,14,30],catbed:[80,83,23,20],lamp:[63,44,13,22],bookcase:[8,48,17,48],teaset:[56,50,12,12],rug:[50,83,50,24],typewriter:[36,48,17,16],window:[50,24,28,37],fireplace:[82,54,20,40],clock:[73,31,12,20]')
a=s.index('  const draw=(id)=>',s.index('function officeRoom'));b=s.index('  const ordered=',a)
s=s[:a]+'''  const draw=(id)=>{const [x,y,w,h]=roomSlots[id];return `<image data-decor-art="${id}" href="${DECOR_ART_351[id]}" x="${(x-w/2)*6.4}" y="${(y-h/2)*4}" width="${w*6.4}" height="${h*4}" preserveAspectRatio="xMidYMax meet"/>`};
  const layer=(kind)=>['day','night'].map(phase=>`<image class="room-3d-${phase}" href="${ROOM_ART_351[kind+'-'+phase]}" width="640" height="400" preserveAspectRatio="none"/>`).join('');
'''+s[b:]
a=s.index('<defs>',s.index('function officeRoom'));b=s.index('${festivalUnlocked(save)',a)
s=s[:a]+'''<defs><radialGradient id="glow"><stop stop-color="#f5c57b" stop-opacity=".5"/><stop offset="1" stop-color="#f5c57b" stop-opacity="0"/></radialGradient><clipPath id="rain-glass"><path d="M225 42H313V96H225ZM326 42H414V96H326ZM225 106H313V163H225ZM326 106H414V163H326Z"/></clipPath></defs>${layer('room')}${window?'<g clip-path="url(#rain-glass)" stroke="#d7ece6" stroke-width="1.8" opacity=".8"><path d="M248 39l-7 21m30-13-7 22m30-17-8 24m51-28-8 23m32-14-7 22m29-27-8 22M251 104l-7 22m27-13-8 23m31-18-8 24m53-27-8 22m29-13-8 25m28-22-7 19"/></g>':''}
  '''+s[b:]
# Keep reward art, remove duplicated flat furniture after it.
a=s.index('<rect x="111" y="54"',s.index('function officeRoom'));b=s.index('${officeArchiveArt()}',a)
s=s[:a]+s[b:]
a=s.index('  <path d="M174 270',s.index('function officeRoom'));b=s.index('  ${ordered.filter',a)
s=s[:a]+'''  ${layer('chair')}
'''+s[b:]
s=s.replace('<rect class="office-evening" width="640" height="400" fill="#263d61" pointer-events="none"/><ellipse class="office-lamp-light" cx="320" cy="235" rx="220" ry="150" fill="url(#glow)" pointer-events="none"/>','',1)
g.write_text(s)
css=p/'styles.css';s=css.read_text()+'''
/* 3.5.1: rendered wood, plaster and furniture share one coherent set. */
.room-3d-night{display:none}
[data-day-phase=night] .room-3d-day{display:none}
[data-day-phase=night] .room-3d-night{display:block}
.room-exit{left:92.5%;top:52%;height:39%;width:13%;transform:translate(-50%,-50%)}
.room-exit>svg{display:none}
.room-board{left:22%;top:25%;width:14%;height:20%}
.room-collection{left:94%;top:13%;width:11%;height:22%}
.room-art image{pointer-events:none}
.room-interact span{color:#fff3dd;background:#453726;border-color:#d6bf94}
''';css.write_text(s)
for f in ['engine.js','index.html','sw.js','package.json']:
 q=p/f;s=q.read_text().replace('3.5.0','3.5.1').replace('v=350','v=351');q.write_text(s)
