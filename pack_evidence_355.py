from pathlib import Path
from PIL import Image,ImageDraw
import base64,io,json,re,shutil
p=Path('candidate-355');p.mkdir(exist_ok=True)
for f in Path('.').glob('*'):
 if f.is_file() and f.suffix in ['.js','.mjs','.css','.json','.html','.md','.webmanifest','.svg'] and not f.name.startswith(('preview','baseline','mobile-test')):
  shutil.copy2(f,p/f.name)
def uri(k):
 im=Image.open('assets-355/'+k+'.png').convert('RGBA');bb=im.getchannel('A').getbbox()
 assert bb and min(bb[0],bb[1],im.width-bb[2],im.height-bb[3])>=1,(k,bb)
 im=im.crop(bb);im.thumbnail((310,255))
 b=io.BytesIO();im.save(b,'WEBP',quality=92,method=6,alpha_quality=100);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
keys=['envelope','opened','key','keyonly','pass','document','letter','technical','object','sample','clockface','lavender','flour','mud','paint','thread','sawdust','ash','chalk','fern','glitter','wax','sand']
art={k:uri(k) for k in keys};assert len(set(art.values()))==len(keys)
g=p/'game.js';s=g.read_text()
i=s.index('function evidenceArt(revealed)')
consts='const EVIDENCE_ART_355='+json.dumps(art,separators=(',',':'))+';\n'
consts+='''const TRACE_ART_355={'polen de lavanda':'lavender','harina fina':'flour','barro rojizo':'mud','pintura azul':'paint','hilo dorado':'thread','serrín de roble':'sawdust','ceniza de chimenea':'ash','tiza blanca':'chalk','hojas de helecho':'fern','purpurina plateada':'glitter','cera de vela':'wax','arena húmeda':'sand'};
function accessEvidenceKey(value){return /^llave\\b/i.test(value||'')?'keyonly':/^(pase|credencial|permiso|tarjeta)\\b/i.test(value||'')?'pass':'document';}
function evidenceImage(k,w=140,h=100,cls=''){
 return `<svg viewBox="0 0 ${w} ${h}" class="${cls}" aria-hidden="true"><image href="${EVIDENCE_ART_355[k]||EVIDENCE_ART_355.document}" x="3" y="3" width="${w-6}" height="${h-6}" preserveAspectRatio="xMidYMid meet"/></svg>`;
}
'''
s=s[:i]+consts+s[i:]
a=s.index('function evidenceArt(revealed)');b=s.index('\n}',a)+2
s=s[:a]+'''function evidenceArt(revealed) {return evidenceImage(revealed?'opened':'envelope',100,82,'evidence-art');}'''+s[b:]
a=s.index('  const shapes={',s.index('function clueIllustration'));b=s.index('\n}',a)
s=s[:a]+'''  // All visual choices use the revealed report category and its own explicit wording.
  const key=category==='sample'?(TRACE_ART_355[emph[0]]||'sample'):category==='key'?(emph[0]?accessEvidenceKey(emph[0]):'key'):category;
  return evidenceImage(EVIDENCE_ART_355[key]?key:'document',130,120,'clue-artwork');'''+s[b:]
a=s.index('function clockEvidence(value)');b=s.index('\nfunction traceEvidence',a)
s=s[:a]+'''function clockEvidence(value){const [h,m]=value.split(':').map(Number);return `<svg viewBox="0 0 140 100" aria-hidden="true"><image href="${EVIDENCE_ART_355.clockface}" x="25" y="5" width="90" height="90" preserveAspectRatio="none"/><path d="M70 50V25" transform="rotate(${h%12*30+m*.5} 70 50)" stroke="#443c2e" stroke-width="4.3" stroke-linecap="round"/><path d="M70 50V17" transform="rotate(${m*6} 70 50)" stroke="#443c2e" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="50" r="3" fill="#aa8650"/></svg>`;}
'''+s[b:]
a=s.index('function traceEvidence(value)');b=s.index('function inspectionVisual',a)
s=s[:a]+'''function traceEvidence(value){return evidenceImage(TRACE_ART_355[value]||'sample');}
function observationArt(f,seen){
 if(seen&&f.kind==='time')return clockEvidence(f.value);
 if(seen&&f.kind==='trace')return traceEvidence(f.value);
 if(seen&&f.kind==='location')return placeArt(f.value,true);
 if(f.kind==='source')return evidenceImage('document');
 if(seen&&f.kind==='access')return evidenceImage(accessEvidenceKey(f.value));
 return evidenceImage('document');
}
'''+s[b:]
# Reuse original rendered facades only for exact matching names; keep other map art as it was.
a=s.index('function placeArt(name,active=false){')+len('function placeArt(name,active=false){')
s=s[:a]+'''
 const rendered={'Café Bellota':'cafe','Archivo Municipal':'archive','Jardín de Invierno':'garden','Estación':'station','Taller del Relojero':'clock'}[name];
 if(rendered)return `<svg class="place-art" viewBox="0 0 130 90" aria-hidden="true"><rect width="130" height="90" fill="${active?'#e8d3a5':'#dbe1c9'}"/><image href="${VILLAGE_ART_350[rendered]}" x="3" y="3" width="124" height="84" preserveAspectRatio="xMidYMid meet"/></svg>`;
'''+s[a:]
g.write_text(s)
css=p/'styles.css';s=css.read_text()+'''
/* 3.5.5: tactile evidence, actual case data remains in the report text, not the illustration. */
.rail-hero .eyebrow,.rail-hero .story-progress-line{color:#e3d6bc!important;opacity:1}
.chapter-art>span{background:#e2d5b6!important;color:#423628!important}
.clue-artwork{background:#e8dfcc;border:1px solid #c5b7a0;border-radius:4px}
''';css.write_text(s)
for f in ['engine.js','index.html','sw.js','package.json']:
 q=p/f;s=q.read_text().replace('3.5.4','3.5.5').replace('v=354','v=355');q.write_text(s)
