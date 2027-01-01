from pathlib import Path
from PIL import Image
import base64,json
p=Path('candidate-378/game.js');s=p.read_text();data={}
for f in sorted(Path('assets-378').glob('*.png')):
 im=Image.open(f).convert('RGB');im.thumbnail((760,320));dst=f.with_suffix('.webp');im.save(dst,'WEBP',quality=86,method=6);data[f.stem]='data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode()
assert len(data)==5
i=s.index('function renderVillageChat(){')
s=s[:i]+'const CHAT_ART_378='+json.dumps(data,separators=(',',':'))+';\n'+'''function villageChatArt(scene){const key=scene.place==='station'&&scene.phase==='night'?'station-night':scene.place;return CHAT_ART_378[key]||'';}
function villageChatCast(scene,people,speaking){const background=villageChatArt(scene);return `<div class="chat-stage-378" style="--chat-art:url('${background}')" aria-label="Personajes de la conversación"><div class="chat-cast">${scene.people.map(name=>{const r=people.find(p=>p.name===name)||{name,role:''};return `<div class="${speaking===name?'speaking':''}"><span>${villageSprite(r)}</span><small>${esc(name.split(' ')[0])}</small></div>`;}).join('')}</div></div>`;}
'''+s[i:]
i=s.index('<div class="chat-cast">',s.index('function renderVillageChat(){'));j=s.index('\n ${done?',i)
s=s[:i]+"${villageChatCast(s,people,speaking)}"+s[j:]
# A phase-specific illustration is based on the saved dialogue, not the current hour.
s=s.replace("c.replay?'RECUERDO DEL PUEBLO':'UN MOMENTO DEL PUEBLO'","c.replay?'RECUERDO DEL PUEBLO':({morning:'MAÑANA',afternoon:'TARDE',night:'NOCHE'}[s.phase]||'UN MOMENTO DEL PUEBLO')",1)
s=s.replace('c.finished=c.scene.choice||\'listen\';renderVillageChat();return;','c.finished=c.scene.choice||\'listen\';renderVillageChat();modalRoot.querySelector(\'.chat-next\')?.focus();return;')
s=s.replace('c.finished=choice;renderVillageChat();','c.finished=choice;renderVillageChat();modalRoot.querySelector(\'.chat-next\')?.focus();')
p.write_text(s)
