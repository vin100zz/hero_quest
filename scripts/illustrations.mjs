// Réintégrer les planches dans la PWA avec « node scripts/illustrations.mjs ».
import { readFileSync, writeFileSync } from 'node:fs';
const path = name => new URL('../'+name, import.meta.url);
const sheets = {
  pions:'heros', bestiaire:'monstres', cover:'accueil', symbols:'icones',
  smallProps:'petits-meubles', wideProps:'grands-meubles', cards:'tresors',
  enemies:'portraits', slab:'dalle', reverse:'dos'
};
const embed = (key, file) => {
  const data = readFileSync(path('assets/'+file+'.webp')).toString('base64');
  return '--'+key+':url(data:image/webp;base64,'+data+')';
};
const html = readFileSync(path('index.html'),'utf8');
const definitions = Object.entries(sheets).map(([key,file])=>embed(key,'peintures/'+file));
definitions.push(embed('plan','plateau'));
const start=html.indexOf('/* Planches illustrées */');
const end=html.indexOf('/* Fin des planches */',start);
if(start<0||end<0)throw new Error('Emplacement des planches introuvable');
const css='#hq-demo{\n'+definitions.join(';\n')+'\n}';
writeFileSync(path('index.html'),html.slice(0,start)+'/* Planches illustrées */\n'+css+'\n'+html.slice(end));
