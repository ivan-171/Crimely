from pathlib import Path
import re,json,base64,io
from PIL import Image
p=Path('candidate-384'); g=p/'game.js';s=g.read_text()
labels=re.findall(r"object:'([^']+)'",(p/'engine.js').read_text())[:50]
keys='necklace parchment e:letter parcel painting trophy roses e:clockface ledger cat jar bell parchment map tray m:lantern photo seeds violin parchment e:keyonly ledger jar parchment painting medal parchment umbrella chess rope ink parchment scarf stamp ledger record roses ledger cake parchment coin map m:cup ledger ribbon ledger parcel parchment map parchment'.split()
assert len(labels)==len(keys)==50
mapping=dict(zip(labels,keys))
art={}
for k in sorted(set(keys)-{'trophy','seeds','e:letter','e:clockface','e:keyonly','m:lantern','m:cup'}):
 im=Image.open('assets-384/'+k+'.png').convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((150,150),Image.Resampling.LANCZOS)
 out=io.BytesIO();im.save(out,format='WEBP',quality=84,method=6);art[k]='data:image/webp;base64,'+base64.b64encode(out.getvalue()).decode()
css=(p/'styles.css').read_text();art['trophy']=re.search(r'\.bottom-nav button\[data-route="stats"\]>span\{background-image:url\(([^)]*)\)',css).group(1)
pos=s.index('function renderCase()')
impl='''// Decorative catalogue indexed exclusively by the public affected-object label.
const CASE_OBJECT_ART_384='''+json.dumps(art,separators=(',',':'))+''';
const CASE_OBJECT_KEYS_384='''+json.dumps(mapping,ensure_ascii=False,separators=(',',':'))+''';
function caseObjectArt384(label){
 const key=Object.hasOwn(CASE_OBJECT_KEYS_384,label)?CASE_OBJECT_KEYS_384[label]:null;
 if(!key)return '';
 if(key.startsWith('e:'))return EVIDENCE_ART_355[key.slice(2)]||'';
 if(key.startsWith('m:'))return MOSAIC_ART_374.objects[key.slice(2)]||'';
 if(key==='seeds')return ERRAND_ART_377.envelopes;
 return CASE_OBJECT_ART_384[key]||'';
}
function caseObjectFigure384(label){
 const art=caseObjectArt384(label);return art?'<figure class="briefing-object-384" aria-label="Ilustración del objeto · no añade pistas"><img src="'+art+'" alt="" width="90" height="90"><figcaption>Ilustración · no es pista</figcaption></figure>':'';
}
'''
s=s[:pos]+impl+s[pos:]
needle='<h1>${esc(c.title)}</h1>\n      <p class="case-intro"><b>Qué ocurrió:</b> ${esc(brief.incident)}</p>'
assert s.count(needle)==1
s=s.replace(needle,'<div class="case-lead-384 ${caseObjectArt384(c.object)?\'has-object\':\'\'}"><div><h1>${esc(c.title)}</h1>\n      <p class="case-intro"><b>Qué ocurrió:</b> ${esc(brief.incident)}</p></div>${caseObjectFigure384(c.object)}</div>')
g.write_text(s)
css+='''\n/* 3.8.4 · Public briefing illustration, not evidence. */\n.case-lead-384.has-object{display:grid;grid-template-columns:minmax(0,1fr) 100px;gap:12px;align-items:center}.briefing-object-384{margin:0;text-align:center;align-self:start;padding:2px 0;color:#53616e}.briefing-object-384 img{width:90px;height:90px;object-fit:contain;display:block;margin:auto;filter:drop-shadow(0 3px 4px #69543a22)}.briefing-object-384 figcaption{font-size:10px;font-weight:600;line-height:1.15;max-width:100px;margin:auto}.case-lead-384>div{min-width:0}.case-lead-384 h1{overflow-wrap:anywhere}@media(min-width:700px){.case-lead-384.has-object{grid-template-columns:minmax(0,1fr) 135px;gap:20px}.briefing-object-384 img{width:110px;height:110px}.briefing-object-384 figcaption{max-width:130px}}@media(max-width:620px){.case-lead-384.has-object{grid-template-columns:minmax(0,1fr) 68px;gap:6px}.briefing-object-384 img{width:63px;height:63px}.briefing-object-384 figcaption{font-size:9px;max-width:68px}.case-lead-384.has-object h1{font-size:23px;line-height:1.1}}\n'''
(p/'styles.css').write_text(css)
for n in ['engine.js','index.html','sw.js','package.json']:
 file=p/n; data=file.read_text().replace('3.8.3','3.8.4').replace('?v=383','?v=384');file.write_text(data)
pkg=json.loads((p/'package.json').read_text());pkg['scripts']['test']+=' && node objects384.test.mjs';(p/'package.json').write_text(json.dumps(pkg,indent=2)+'\n')
print('mapped',len(mapping),'asset count',len(art),'bytes',sum(len(a) for a in art.values()))
