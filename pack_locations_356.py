from pathlib import Path
from PIL import Image
import base64,io,json,re,shutil
p=Path('candidate-356');p.mkdir(exist_ok=True)
for f in Path('.').glob('*'):
 if f.is_file() and f.suffix in ['.js','.mjs','.css','.json','.html','.md','.webmanifest','.svg'] and not f.name.startswith(('preview','baseline','mobile-test')):
  shutil.copy2(f,p/f.name)
def uri(k):
 im=Image.open('assets-356/'+k+'.png').convert('RGBA');bb=im.getchannel('A').getbbox()
 assert bb and min(bb[0],bb[1],im.width-bb[2],im.height-bb[3])>=1,(k,bb)
 im=im.crop(bb);im.thumbnail((308,216),Image.Resampling.LANCZOS);canvas=Image.new('RGBA',(320,227));canvas.alpha_composite(im,((320-im.width)//2,220-im.height))
 b=io.BytesIO();canvas.save(b,'WEBP',quality=92,method=6,alpha_quality=100);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
mapping={'Biblioteca':'library','Museo Local':'museum','Ayuntamiento':'townhall','Tienda de Antigüedades':'antiques','Plaza del Reloj':'square','Panadería':'bakery','Casa del Lago':'lakehouse','Galería':'gallery','Hotel Mirlo':'hotel','Mercado Cubierto':'market','Teatro':'theatre','Puente Viejo':'bridge','Parque de los Sauces':'park','Salón de Té':'tearoom','Invernadero':'greenhouse'}
art={k:uri(v) for k,v in mapping.items()};assert len(set(art.values()))==15
g=p/'game.js';s=g.read_text();i=s.index('function placeArt(name,active=false){');s=s[:i]+'const CASE_PLACES_356='+json.dumps(art,separators=(',',':'),ensure_ascii=False)+';\n'+s[i:]
a=s.index(" const rendered=",s.index('function placeArt'));b=s.index('  const n=',a)
s=s[:a]+''' const rendered={'Café Bellota':'cafe','Archivo Municipal':'archive','Jardín de Invierno':'garden','Estación':'station','Taller del Relojero':'clock'}[name];
 const photo=CASE_PLACES_356[name]||(rendered&&VILLAGE_ART_350[rendered]);
 if(photo)return `<svg class="place-art" viewBox="0 0 130 90" aria-hidden="true"><rect width="130" height="90" fill="${active?'#e8d3a5':'#dbe1c9'}"/><image href="${photo}" x="1" y="1" width="128" height="88" preserveAspectRatio="xMidYMid meet"/></svg>`;
'''+s[b:];g.write_text(s)
for f in ['engine.js','index.html','sw.js','package.json']:
 q=p/f;s=q.read_text().replace('3.5.5','3.5.6').replace('v=355','v=356');q.write_text(s)
