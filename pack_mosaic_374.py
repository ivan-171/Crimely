"""Pack exact silhouettes from the same model alpha, and one shared image cut by SVG viewBoxes."""
from pathlib import Path
import base64,json
from PIL import Image
root=Path('candidate-374');src=root/'game.js';s=src.read_text()
data={'objects':{},'silhouettes':{}}
for k in ['jug','bird','book','clock','lantern','key','cup','shell','bell','bottle','leaf','globe']:
 im=Image.open(Path('assets-374')/(k+'.png')).convert('RGBA');box=im.getchannel('A').getbbox();im=im.crop(box);im.thumbnail((162,162));tile=Image.new('RGBA',(180,180));tile.paste(im,((180-im.width)//2,(180-im.height)//2))
 mask=Image.new('RGBA',tile.size,(62,49,38,0));mask.putalpha(tile.getchannel('A'))
 for name,img in [('objects',tile),('silhouettes',mask)]:
  dst=Path('assets-374')/(k+'-'+name+'.webp');img.save(dst,'WEBP',lossless=True,method=6);data[name][k]='data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode()
im=Image.open('assets-374/picture.png').convert('RGB');im.thumbnail((720,540));im.save('assets-374/picture.webp','WEBP',quality=87,method=6)
data['picture']='data:image/webp;base64,'+base64.b64encode(Path('assets-374/picture.webp').read_bytes()).decode()
i=s.index('function mosaicIcon(');j=s.index('let mosaicSelected=',i)
legacy=s[i:j].replace('function mosaicIcon(', 'function mosaicIconLegacy(',1).replace('function mosaicPicture(', 'function mosaicPictureLegacy(',1)
new='''function mosaicIcon(id,silhouette=false){const uri=MOSAIC_ART_374[silhouette?'silhouettes':'objects'][id];return uri?`<svg viewBox="0 0 68 70" aria-hidden="true"><image href="${uri}" x="0" y="1" width="68" height="68" preserveAspectRatio="xMidYMid meet"/></svg>`:mosaicIconLegacy(id,silhouette);}
function mosaicPicture(id=null){const i=MOSAIC_TARGETS.indexOf(id),x=i<0?0:(i%2)*120,y=i<0?0:Math.floor(i/2)*90;return `<svg viewBox="${x} ${y} ${i<0?240:120} ${i<0?180:90}" aria-hidden="true"><image href="${MOSAIC_ART_374.picture}" width="240" height="180" preserveAspectRatio="none"/></svg>`;}
'''
s=s[:i]+'const MOSAIC_ART_374='+json.dumps(data,separators=(',',':'))+';\n'+legacy+new+s[j:]
# A compressed intro after beginning still tells the user what to do on every return.
i=s.index('function renderMosaic(){');j=s.index('\n}',i);t=s[i:j]
t=t.replace('<section class="mosaic-header">','<section class="mosaic-header ${s.begun?\'mosaic-begun\':\'\'}">')
t=t.replace('Elara quiere recuperar la antigua imagen de la estación. Cuatro placas de cerámica se confundieron con los objetos de la vitrina.',"${s.solved?'El cuadro está expuesto en el archivo.':s.begun?` ${s.found.length}/4 placas encontradas`:'Elara busca cuatro placas de cerámica para recuperar la antigua imagen de la estación.'}")
t=t.replace('Busca las formas correspondientes entre los objetos. No hay límite de intentos.','Encuentra los cuatro objetos con estas siluetas.')
t=t.replace('Selecciona dos placas para intercambiarlas. Une las vías, los tejados y las montañas; las cuatro piezas forman una sola imagen.','Toca dos placas para intercambiarlas y completar la imagen.')
s=s[:i]+t+s[j:];src.write_text(s)
print('PACKED',sum(len(v) for group in [data['objects'],data['silhouettes']] for v in group.values()),len(data['picture']))
