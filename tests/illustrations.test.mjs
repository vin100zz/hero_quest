import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url));
const html=read('index.html').toString();
const sheets=new Map([...html.matchAll(/--(\w+):url\(data:image\/webp;base64,([A-Za-z0-9+/=]+)\)/g)]
  .map(([,name,bytes])=>[name,Buffer.from(bytes,'base64')]));
const source=html.split('<script>')[1].split('</script>')[0];
const logic=source.slice(source.indexOf('const shapes='),source.indexOf(" el.addEventListener('click',e=>{const b="));

function view(){
  const stub={addEventListener(){},querySelector(){return null},querySelectorAll(){return []}};
  return runInNewContext(logic+`
    lens={clientWidth:390,clientHeight:410};cam.size=47;
    bindCamera=()=>{};
    bestiary(s);
    return {s,shapes,ico,campaign,equipment,elements,relics,treasures,treasureArt,drawPanel,
      furniture,furnitureIcon,pawn,portraitArt,mark,validGame,decorations,
      screen(key='',id=0){modal=key;info=id;render();return el.innerHTML},
      lobbyView(){lobby=true;modal='';showLobby();return el.innerHTML}};
  }
  setup(stub,'test')`,{
    stub,window:{},ResizeObserver:class {disconnect(){}},
    clearTimeout(){},updateAppStatus(){}
  });
}
function check(markup){
  assert.doesNotMatch(markup,/NaN|undefined|<svg|url\(https?:/);
  for(const [,key] of markup.matchAll(/background-image:var\(--(\w+)\)/g))assert.ok(sheets.has(key),key);
  for(const [,x,y] of markup.matchAll(/background-position:([.\d-]+)% ([.\d-]+)%/g)){
    assert.ok(+x>=0&&+x<=100&&+y>=0&&+y<=100);
  }
}

test('Les planches WebP utilisées par la PWA correspondent aux fichiers du projet',()=>{
  const assets={pions:'heros',bestiaire:'monstres',cover:'accueil',symbols:'icones',
    smallProps:'petits-meubles',wideProps:'grands-meubles',cards:'tresors',
    enemies:'portraits',slab:'dalle',reverse:'dos'};
  for(const [key,name] of Object.entries(assets)){
    const bytes=sheets.get(key);
    assert.ok(bytes?.equals(read('assets/peintures/'+name+'.webp')),name);
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
  assert.ok(sheets.get('plan').equals(read('assets/plateau.webp')));
});

test('24 illustrations distinctes et portrait du monstre errant de chaque quête',()=>{
  const v=view();
  const art=v.treasures.map(v.treasureArt);
  assert.equal(new Set(art).size,24);
  for(const [index,c] of v.treasures.entries()){
    check(art[index]);
    assert.match(art[index],/var\(--cards\)/);
    assert.equal(art[index].split('background-position:')[1].split('"')[0],
      (index%4*100/3)+'% '+(Math.floor(index/4)*20)+'%');
    const card={kind:'card',title:c.name,icon:c.icon,detail:'Test',draw:c.id};
    assert.ok(v.validGame({...v.s,pending:[card]}),c.name);
    const panel=v.drawPanel(card);
    check(panel);
    assert.equal(panel.includes('beast-picture'),!!c.roamer);
  }
  for(const [i,q] of v.campaign.entries()){
    v.s.chapter=i;
    assert.ok(v.drawPanel({draw:'wake',detail:''}).includes(v.portraitArt(q.roamer)));
  }
});

test('Les icônes de commande, les objets, les meubles et les dés ont un visuel',()=>{
  const v=view();
  const names=[...Object.keys(v.equipment),...Object.keys(v.elements),...v.relics.map(r=>r.key)];
  for(const name of names)assert.ok(Object.hasOwn(v.shapes,name),name);
  const icons=Object.keys(v.shapes).map(v.ico);
  assert.equal(new Set(icons).size,icons.length);
  icons.forEach(check);
  const props=v.furniture.map(v.furnitureIcon);
  assert.equal(new Set(props).size,12);
  props.forEach(check);
  const pawns=Array.from({length:12},(_,i)=>v.pawn(i));
  assert.equal(new Set(pawns).size,12);
  for(let n=1;n<=6;n++){
    assert.equal(v.mark(n,true).match(/grid-area:/g).length,n);
    assert.equal(v.mark(n,false),v.ico(['skull','white','skull','black','white','skull'][n-1]));
  }
  const board=v.decorations(new Set(Array.from({length:494},(_,i)=>i)));
  check(board);
  assert.equal((board.match(/class="fixture/g)||[]).length,15);
});

test('Le plateau et les fenêtres utilisent les ressources locales',()=>{
  const v=view();
  for(const key of ['','search','treasures','bag','armory','bestiary','pause'])check(v.screen(key));
  for(let n=4;n<=11;n++)check(v.screen('beast',n));
  for(const f of v.furniture)check(v.screen('furniture',f.at));
  check(v.lobbyView());
});
