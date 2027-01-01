from pathlib import Path
from PIL import Image,ImageDraw
import json,base64,io,re
p=Path('candidate-350');assets={}
contact=Image.new('RGB',(960,760),'#adb893');d=ImageDraw.Draw(contact)
for i,k in enumerate(['cafe','archive','post','station','garden','clock','office']):
 im=Image.open('assets-350/'+k+'.png').convert('RGBA');assert im.size==(384,272);bbox=im.getchannel('A').getbbox();print(k,bbox)
 assert bbox and min(bbox[0],bbox[1],384-bbox[2],272-bbox[3])>=2,(k,bbox)
 crop=im.crop(bbox);crop.thumbnail((308,216),Image.Resampling.LANCZOS);im=Image.new('RGBA',(320,227),(0,0,0,0));im.alpha_composite(crop,((320-crop.width)//2,220-crop.height));b=io.BytesIO();im.save(b,'WEBP',quality=90,method=6,alpha_quality=100);assets[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
 z=im.copy();z.thumbnail((235,170));x=(i%4)*240;y=(i//4)*340;contact.paste(z,(x+(240-z.width)//2,y+20),z);d.text((x+10,y+190),k,fill='#38291d')
contact=contact.crop((0,0,960,590));contact.save('/tmp/crimely-facades350.jpg',quality=94)
g=p/'game.js';s=g.read_text();i=s.index('function villageFacade(p){');s=s[:i]+'const VILLAGE_ART_350='+json.dumps(assets,separators=(',',':'))+';\n'+s[i:]
a='return `<svg viewBox="0 0 128 90" class="village-facade" aria-hidden="true"><ellipse';b='if(VILLAGE_ART_350[p.id])return `<svg viewBox="0 0 128 90" class="village-facade" aria-hidden="true"><ellipse cx="64" cy="81" rx="49" ry="6" fill="#405846" opacity=".24"/><image href="${VILLAGE_ART_350[p.id]}" width="128" height="90" preserveAspectRatio="xMidYMid meet"/></svg>`;\n '+a
assert a in s;s=s.replace(a,b,1)
a=s.index('function villageMapArt(){');b=s.index('function villageSprite(r){',a);s=s[:a]+Path('village_map_350.mjs').read_text()+'\n'+s[b:];g.write_text(s)
css=p/'styles.css';s=css.read_text();s+='''\n/* 3.5.0: miniature village art — labels sit over the map rather than in dark boxes. */
.village-map{border-color:#806a49;box-shadow:0 6px 15px #4d42333b}
.village-building .village-facade{width:111%;max-height:calc(100% - 14px);overflow:visible;flex-shrink:0;filter:drop-shadow(0 2px 2px #40513940)}
.village-building strong{background:none;border:0;box-shadow:none;padding:2px 2px;color:#fff4d8;text-shadow:0 1px 3px #28382b,1px 0 #28382b,-1px 0 #28382b,0 -1px #28382b;font-weight:800;letter-spacing:0}
.village-building:hover strong,.village-building:focus-visible strong{text-decoration:underline;text-underline-offset:2px}
.village-occupants{background:#e8d6a7;color:#423720;border-color:#ab8c50;box-shadow:0 1px 3px #4b3b3250}
[data-day-phase=night] .village-facade{filter:brightness(1.02) drop-shadow(0 2px 2px #30443650)}
[data-day-phase=night] .village-ground{filter:brightness(.76) saturate(.83)}
''';css.write_text(s)
p1=p/'engine.js';p1.write_text(p1.read_text().replace("GAME_VERSION = '3.4.1'","GAME_VERSION = '3.5.0'",1))
for f in ['index.html','sw.js']:
 q=p/f;s=q.read_text().replace('v=341','v=350').replace('bramblewick-v3.4.1','bramblewick-v3.5.0');q.write_text(s)
q=p/'package.json';q.write_text(q.read_text().replace('"version": "3.4.1"','"version": "3.5.0"'))
