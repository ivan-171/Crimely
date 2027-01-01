from pathlib import Path
from PIL import Image,ImageDraw
import base64,io,json,re,shutil
p=Path('candidate-352');p.mkdir(exist_ok=True)
for f in Path('.').glob('*'):
 if f.is_file() and f.suffix in ['.js','.mjs','.css','.json','.html','.md','.webmanifest','.svg'] and not f.name.startswith(('preview','baseline','mobile-test')):
  shutil.copy2(f,p/f.name)
def uri(im,quality=91):
 b=io.BytesIO();im.save(b,'WEBP',quality=quality,method=6,alpha_quality=100);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
art={};portraits={};contact=Image.new('RGB',(960,440),'#e1d7bc');d=ImageDraw.Draw(contact)
keys=['Mabel Kettle','Briar Huxley','Arlo Tern','Elara Wick','Jasper Rooke','Nora Vale','Tobias Reed','Detective']+[f'guest-{i:02}' for i in range(12)]
for i,k in enumerate(keys):
 im=Image.open('assets-352/'+k.lower().replace(' ','-')+'.png').convert('RGBA');bbox=im.getchannel('A').getbbox()
 assert bbox and min(bbox[0],bbox[1],272-bbox[2],416-bbox[3])>=1,(k,bbox)
 crop=im.crop(bbox);crop.thumbnail((178,252),Image.Resampling.LANCZOS)
 frame=Image.new('RGBA',(180,260));frame.alpha_composite(crop,((180-crop.width)//2,254-crop.height))
 if not k.startswith('guest'):art[k]=uri(frame)
 # portrait is deliberately cropped from same figure, rather than a separate identity.
 head=im.crop((max(0,bbox[0]-5),max(0,bbox[1]-3),min(272,bbox[2]+5),bbox[1]+int((bbox[3]-bbox[1])*.57)))
 head.thumbnail((142,164),Image.Resampling.LANCZOS)
 face=Image.new('RGBA',(160,186));face.alpha_composite(head,((160-head.width)//2,180-head.height))
 portraits[k]=uri(face)
 z=face.copy();z.thumbnail((94,130));x=(i%10)*96;y=(i//10)*220;contact.paste(z,(x+(96-z.width)//2,y+25),z);d.text((x+3,y+163),k.split()[0],fill='#38291d')
contact.save('/tmp/crimely-suspects352.jpg',quality=94)
g=p/'game.js';s=g.read_text();i=s.index('function portrait(s) {')
code='const RESIDENT_3D_352='+json.dumps(art,separators=(',',':'))+';\nconst PORTRAIT_3D_352='+json.dumps(portraits,separators=(',',':'))+';\n'
code+='''
function residentPortraitKey(name,names=[]){
 const hash=value=>{let n=2166136261;for(const c of String(value||''))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n%12};
 const key=i=>'guest-'+String(i).padStart(2,'0');
 if(Object.hasOwn(PORTRAIT_3D_352,name))return name;
 // Allocate unique appearance slots from the visible roster only. All screens use this same
 // deterministic allocation; no role, evidence, interview state or answer is consulted.
 if(!names.includes(name))return key(hash(name));
 const used=new Set();
 for(const n of [...new Set(names)].sort()){
  if(Object.hasOwn(PORTRAIT_3D_352,n))continue;
  const start=hash(n);let slot=start;
  for(let offset=0;offset<12;offset++){slot=(start+offset)%12;if(!used.has(slot))break}
  used.add(slot);if(n===name)return key(slot);
 }
 return key(hash(name));
}
function resident3D(r){
 const names=typeof save!=='undefined'?(save.activeCase?.caseData?.suspects||[]).map(p=>p.name):[];
 return PORTRAIT_3D_352[residentPortraitKey(r.name,names)];
}
'''
s=s[:i]+code+s[i:]
# All fixed and generated names have matching portraits. No game state, attributes or clues used.
a=s.index('function portrait(s) {');b=s.index('function evidenceArt(',a)
s=s[:a]+'''function portrait(s) {
  const img=resident3D(s);
  return `<svg viewBox="0 0 72 84" aria-hidden="true" class="portrait"><rect width="72" height="84" fill="#e1d7bc"/><circle cx="36" cy="35" r="31" fill="#b9c9b9"/><image href="${img}" width="72" height="84" preserveAspectRatio="xMidYMid meet"/></svg>`;
}
'''+s[b:]
a=s.index('function villageSprite(r){')+len('function villageSprite(r){')
s=s[:a]+'''
 const rendered=RESIDENT_3D_352[r.name];
 if(rendered)return `<svg class="village-sprite" viewBox="0 0 74 119" aria-hidden="true"><ellipse cx="37" cy="114" rx="23" ry="3" fill="#5f503a" opacity=".27"/><g class="village-sprite-body"><image href="${rendered}" width="74" height="117" preserveAspectRatio="xMidYMax meet"/></g></svg>`;
'''+s[a:]
a=s.index('function detectiveMapArt(){');b=s.index('\n',a)
s=s[:a]+'''function detectiveMapArt(){return `<svg viewBox="0 0 42 57" aria-hidden="true"><ellipse cx="21" cy="53" rx="12" ry="2" fill="#465842" opacity=".42"/><image href="${RESIDENT_3D_352.Detective}" width="42" height="56" preserveAspectRatio="xMidYMax meet"/></svg>`;}
'''+s[b:]
g.write_text(s)
for f in ['engine.js','index.html','sw.js','package.json']:
 q=p/f;s=q.read_text().replace('3.5.1','3.5.2').replace('v=351','v=352');q.write_text(s)
