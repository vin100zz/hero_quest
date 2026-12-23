import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const script = read('index.html').split('<script>')[1].split('</script>')[0];
const logic = script.slice(script.indexOf('const shapes='), script.indexOf(" el.addEventListener('click',e=>{const b="))
  .replace(/ function render\(\)\{[\s\S]*? function doAction/, ' function render(){cam.size=47} function doAction');

function open(storage, ...bytes) {
  const stub = {addEventListener(){}, querySelector(){return null}};
  const crypto = {getRandomValues(buf){
    assert.ok(bytes.length,'Reprise avec un nouveau tirage');
    buf[0]=bytes.shift();
  }};
  return runInNewContext(logic+`
    slot=createSlot('partie');
    restore({privateContent:{test:slot.read()}});
    cam.size=47;
    return {get game(){return s},get modal(){return modal},slot,save,run:doAction,trigger,id,
      showLobby(){lobby=true;modal=''},hero,resolveCombat,canDisarm,handleTrap,remaining,doors,
      spellBlock,reach,moves,travel,visible,checkCourage,hurt,opponents};
  }
  setup(stub,'test')`, {stub,crypto,window:{localStorage:storage},ResizeObserver:class {}});
}
function memory(){
  const entries = new Map();
  return {getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
}
function choose(p,...groups){
  for(const g of groups)p.run('group-'+g);
  p.run('ready');
}
function mage(groups,...bytes){
  const storage=memory(),p=open(storage,...bytes);
  p.showLobby();p.run(groups.length===1?'pick1':'pick2');p.run('new');choose(p,...groups);
  p.reload=(...next)=>open(storage,...next);
  return p;
}
function cast(p,k,target='self'){
  p.run('book');p.run('spell-'+k);p.run(target);
}
function enemy(p,n=4,x=13,y=9){
  p.game.met=[n];p.game.pos[n]=p.id(x,y);
}

test('Chaque héros conserve ses PV et utilise les dés de sa classe',()=>{
  for(const [id,role,hp,attack] of [[0,'Barbare',8,3],[1,'Elfe',6,2],[2,'Enchanteur',4,1],[3,'Nain',7,2]]){
    const storage=memory();
    const player=open(storage);
    player.showLobby();player.run('pick'+id);
    assert.equal(storage.getItem('partie'),undefined);
    player.run('new');
    if(id===1)choose(player,'water');
    if(id===2)choose(player,'water','air','fire');
    const loaded=open(storage,...Array(attack).fill(1));
    assert.equal(loaded.hero().role,role);
    assert.equal(loaded.game.life[0],hp);
    loaded.resolveCombat(0,4);
    assert.equal(loaded.game.pending[0].attack.length,attack);
  }
});

test('Changer de héros puis annuler préserve une sauvegarde de Lyra sans champ hero',()=>{
  const storage=memory();
  const old=open(storage,1,5);
  delete old.game.hero;
  old.game.life[0]=6;
  old.run('walk');
  const raw=storage.getItem('partie');
  const player=open(storage);
  player.showLobby();player.run('pick2');player.run('new');
  choose(player,'air','earth','water');
  assert.equal(player.modal,'new');
  player.run('close');player.run('resume');
  assert.equal(storage.getItem('partie'),raw);
  assert.equal(player.hero().name,'Lyra');
  assert.equal(player.modal,'dice');
  assert.deepEqual([...player.game.movement],[2,6]);
  assert.equal(player.game.life[0],6);
});

test('Le Nain désarme sans outils, seul un bouclier noir déclenche la lance',()=>{
  for(let roll=0;roll<6;roll++){
    const player=open(memory(),roll);
    player.showLobby();player.run('pick3');player.run('new');
    const s=player.game,p=player.id(14,8);
    s.pos[0]=player.id(13,8);s.steps=2;s.known.push(p);
    assert.equal(s.tools,false);assert.ok(player.canDisarm(p));
    player.handleTrap(p,'disarm');
    assert.equal(s.life[0],roll===3?6:7);
    assert.equal(s.act,false);
  }
});

test('Le soin est plafonné et ne revient pas au tour suivant après reprise',()=>{
  const storage=memory(),player=open(storage);
  player.showLobby();player.run('pick1');player.run('new');
  choose(player,'water');
  player.game.life[0]=4;
  cast(player,'waterHeal');
  assert.equal(player.game.life[0],6);assert.equal(player.game.act,false);
  const loaded=open(storage);
  loaded.run('advance');loaded.run('pass');loaded.game.life[0]=5;
  cast(loaded,'waterHeal');
  assert.equal(loaded.game.life[0],5);
});

test('Feu du courroux exige une cible visible et son effet est conservé sans double dégât',()=>{
  const player=mage(['fire','air','water'],3);
  player.run('book');player.run('spell-wrath');
  assert.equal(player.modal,'book');
  player.game.met=[4];player.game.pos[4]=player.id(14,9);
  player.run('spell-wrath');player.run('enemy-4');
  const loaded=player.reload();
  assert.equal(loaded.game.life[4],0);assert.equal(loaded.game.pos[4],-1);
  assert.deepEqual([...loaded.game.magic.used],['wrath']);assert.equal(loaded.game.act,false);
  assert.equal(loaded.game.pending.length,1);
});

test('Les quatre groupes ont trois sorts distincts et les sélections incomplètes ne démarrent pas',()=>{
  const all=['air','fire','earth','water'];
  const cards=all.map(group=>[...mage([group]).remaining()]);
  assert.ok(cards.every(group=>group.length===3));
  assert.equal(new Set(cards.flat()).size,12);
  const storage=memory(),p=open(storage);
  p.showLobby();p.run('pick2');p.run('new');choose(p,'water','air');
  assert.equal(p.modal,'schools');assert.equal(storage.getItem('partie'),undefined);
  choose(p,'earth');
  assert.equal(p.remaining().length,9);assert.equal(p.spellBlock('wrath'),'Sort inconnu');
  assert.equal(open(storage).remaining().length,9);
});

test('Une ancienne partie de Mira garde sa manche et ses sorts déjà dépensés',()=>{
  const storage=memory(),p=open(storage);
  Object.assign(p.game,{hero:2,healed:true,bolted:true,round:7});
  delete p.game.gear; // La partie antérieure aux grimoires ne possédait pas encore d’inventaire.
  p.game.life[0]=3;p.save();
  const u=open(storage);
  u.showLobby();u.run('resume');assert.equal(u.modal,'schools');
  choose(u,'water','earth','fire');
  const q=open(storage);
  assert.equal(q.game.round,7);assert.equal(q.game.life[0],3);
  assert.deepEqual([...q.game.magic.used],['waterHeal','wrath']);
  assert.equal(q.remaining().length,7);
});

test('Vent vif donne quatre dés une fois et conserve le jet pendant la reprise',()=>{
  const p=mage(['air'],0,1,2,3);
  cast(p,'wind');p.run('advance');p.run('walk');
  const q=p.reload(1,1);
  assert.equal(q.modal,'dice');assert.equal(q.game.steps,10);
  assert.deepEqual([...q.game.movement],[1,2,3,4]);
  q.run('advance');q.run('pass');q.run('walk');
  assert.equal(q.game.movement.length,2);
});

test('Tempête suspend exactement une activation adverse',()=>{
  const p=mage(['air'],1,1);enemy(p);
  cast(p,'storm','enemy-4');p.run('advance');p.run('pass');
  assert.equal(p.game.pending[0].kind,'card');assert.equal(p.game.magic.storm,null);
  p.run('advance');p.run('pass');
  assert.equal(p.game.pending[0].kind,'combat');
});

test('Génie ouvre une porte connue à distance sans révéler les secrets ni déplacer le héros',()=>{
  const p=mage(['air']),s=p.game,here=s.pos[0];
  const secret=p.doors.find(d=>d.secret);
  cast(p,'genie','gate-'+secret.key);
  assert.equal(s.act,true);assert.equal(p.remaining().length,3);
  p.run('gate-83186');
  assert.equal(s.pos[0],here);assert.equal(s.movement,null);
  assert.ok(s.open.includes(83186));assert.ok(s.met.includes(4));assert.equal(s.act,false);
});

test('Génie utilise cinq dés de combat et laisse le monstre se défendre',()=>{
  const p=mage(['air'],0,1,1,1,1,3);enemy(p);
  cast(p,'genie','enemy-4');
  const q=p.reload(),r=q.game.pending[0];
  assert.equal(r.attack.length,5);assert.equal(r.blocks,1);assert.equal(r.damage,0);
  assert.equal(q.remaining().length,2);
});

test('Feu, chaque 5 ou 6 annule un dégât, même après rechargement',()=>{
  for(const [key,bytes,hp] of [['wrath',[4],1],['flame',[5,4],1],['flame',[3,5],0]]){
    const p=mage(['fire'],...bytes);enemy(p);
    cast(p,key,'enemy-4');
    const q=p.reload();
    assert.equal(q.game.life[4],hp);assert.equal(q.game.pending[0].kind,'magic');
    assert.equal(q.game.pending[0].values.length,bytes.length);assert.equal(q.remaining().length,2);
  }
});

test('Courage ajoute deux dés à la prochaine attaque et se rompt si la cible disparaît',()=>{
  const p=mage(['fire'],1,1,1,1);enemy(p);
  cast(p,'courage');p.run('advance');p.resolveCombat(0,4);
  assert.equal(p.game.pending[0].attack.length,4);assert.equal(p.game.magic.effects.length,0);
  const q=mage(['fire']);enemy(q);cast(q,'courage');
  q.game.pos[4]=q.id(12,6);q.checkCourage();
  assert.equal(q.game.magic.effects.length,0);
});

test('Sommeil bloque la défense et le tour, puis un 6 réveille le gobelin',()=>{
  const p=mage(['water'],1,0);enemy(p);
  cast(p,'sleep','enemy-4');p.run('advance');p.run('pass');
  const q=p.reload(5,1,1);
  assert.equal(q.game.magic.sleep,4);assert.equal(q.game.pending.length,1);
  q.run('advance');q.run('pass');
  assert.equal(q.game.magic.sleep,null);assert.equal(q.game.pending[1].kind,'combat');
  const other=mage(['water'],1,0,1);enemy(other);
  cast(other,'sleep','enemy-4');other.run('advance');other.resolveCombat(0,4);
  assert.equal(other.game.pending[0].defence.length,0);assert.equal(other.game.life[4],0);
});

test('Sommeil exclut les morts-vivants et accepte la résistance immédiate',()=>{
  const p=mage(['water'],5);enemy(p,5);
  assert.match(p.spellBlock('sleep'),/immunisés/);
  enemy(p,4,12,8);cast(p,'sleep','enemy-4');
  assert.equal(p.game.magic.sleep,null);assert.equal(p.remaining().length,2);
});

test('Le voile permet le transit mais interdit de finir sur un ennemi',()=>{
  const p=mage(['water'],0,0);enemy(p);
  cast(p,'mist');p.run('advance');p.run('walk');p.run('advance');
  const q=p.reload(),end=q.id(14,9);
  assert.equal(q.reach().includes(q.id(13,9)),false);assert.ok(q.reach().includes(end));
  q.run('t'+end);assert.equal(q.game.pos[0],end);assert.equal(q.game.steps,0);
});

test('Passe-muraille franchit un mur sans ouvrir de porte ni rendre la cible visible à travers lui',()=>{
  const p=mage(['earth'],2,0),v=p.id(11,6);
  cast(p,'rockWalk');p.run('advance');p.run('walk');p.run('advance');
  assert.ok(p.reach().includes(v));assert.ok(!p.game.seen.includes(v));
  assert.equal(p.visible(v),false);p.run('t'+v);
  assert.equal(p.game.pos[0],v);assert.equal(p.game.open.length,0);
  assert.ok(p.game.seen.includes(v));assert.ok(p.game.met.includes(4));
});

test('Peau de roc donne un troisième dé de défense jusqu’au premier dégât',()=>{
  const p=mage(['earth'],0,1,1,1,1,0,1,0,0,0);
  cast(p,'skin');p.run('advance');p.resolveCombat(4,0);
  assert.equal(p.game.pending[0].defence.length,3);assert.ok(p.game.magic.effects.includes('skin'));
  p.resolveCombat(4,0);
  assert.equal(p.game.life[0],5);assert.equal(p.game.magic.effects.length,0);
});

test('À zéro PV, la guérison sauve le héros seulement si son action reste disponible',()=>{
  for(const action of [true,false]){
    const p=mage(['earth']);
    p.game.life[0]=1;p.game.act=action;
    p.trigger(p.id(11,10),p.game.pos[0]);p.run('advance');
    const q=p.reload();
    assert.equal(q.modal,action?'revive':'loss');
    if(action){
      q.run('rescue-bodyHeal');assert.equal(q.game.life[0],4);
      q.run('advance');assert.equal(q.game.round,2);assert.equal(q.remaining().length,2);
    }
  }
});

test('La fermeture pendant le lancer conserve les dés et les pas sans relancer',()=>{
  const storage=memory();
  open(storage,1,3).run('walk');
  const next=open(storage);
  assert.equal(next.modal,'dice');
  assert.deepEqual([...next.game.pending[0].values],[2,4]);
  next.run('advance');
  const moved=open(storage);
  assert.equal(moved.modal,'');
  assert.equal(moved.game.steps,6);
  moved.run('search');moved.run('traps');
  const search=open(storage);
  assert.equal(search.game.pending[0].kind,'card');
  assert.equal(search.game.known.length,2);
  assert.equal(search.game.act,false);
});

test('La reprise conserve le choix obligatoire après un éboulement',()=>{
  const storage=memory();
  const first=open(storage,1,1,1);
  const rock=first.id(10,2);
  first.game.pos[0]=rock;
  first.game.seen.push(first.id(10,1),rock,first.id(10,3));
  first.trigger(rock,first.id(10,3));first.save();
  const second=open(storage);
  assert.equal(second.modal,'dice');
  second.run('advance');
  assert.equal(open(storage).modal,'escape');
});

test('Une copie indépendante protège contre une sauvegarde endommagée',()=>{
  const storage=memory();
  const first=open(storage,2,2);
  first.save();first.run('walk');
  const second=open(storage);
  second.run('advance');
  const invalid=JSON.parse(storage.getItem('partie'));
  invalid.game.log=['<img onerror=alert(1)>'];
  storage.setItem('partie',JSON.stringify(invalid));
  const recovered=open(storage);
  assert.match(recovered.slot.warning,/précédente/);
  assert.equal(recovered.modal,'dice');
  recovered.run('advance');recovered.run('pause');recovered.run('menu');
  recovered.run('new');recovered.run('reset');
  assert.equal(storage.getItem('partie.previous'),undefined);
  assert.equal(open(storage).game.movement,null);
});

test('Le jeu reste utilisable quand les écritures sont bloquées',()=>{
  const storage=memory();
  storage.setItem=()=>{throw new Error('QuotaExceededError')};
  const player=open(storage,2,4);
  player.run('walk');player.run('advance');
  assert.equal(player.game.steps,8);
  assert.match(player.slot.warning,/non sauvegardée/);
});

test('Le cache sert les deux adresses de lancement et reste isolé sur GitHub Pages',async()=>{
  const scope='https://example.github.io/hero_quest/';
  const events={},files=new Set(),deleted=[];
  const self={registration:{scope},addEventListener:(k,fn)=>events[k]=fn,skipWaiting(){},clients:{claim(){}}};
  const cache={addAll:requests=>requests.forEach(r=>files.add(r.url)),match:key=>files.has(key)&&key};
  let version;
  const caches={open:key=>{version=key;return cache},keys:()=>[version,'crypte:'+scope+':old','autre-jeu'],delete:k=>deleted.push(k)};
  runInNewContext(read('sw.js'),{self,caches,URL,Request});
  const dispatch=(event,path)=>new Promise(resolve=>events[event]({
    waitUntil:resolve,respondWith:resolve,request:{url:scope+path,method:'GET'}
  }));
  await dispatch('install');
  await dispatch('activate');
  assert.deepEqual(deleted,['crypte:'+scope+':old']);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  for(const path of [manifest.start_url,'index.html?offline=1']){
    assert.equal(await dispatch('fetch',path),scope+'index.html');
  }
  for(const file of files)assert.ok(read(file.slice(scope.length)).length);
  for(const icon of manifest.icons)assert.ok(files.has(scope+icon.src));
  assert.ok(files.has(scope+'manifest.webmanifest'));
  assert.ok(files.has(scope+'icons/apple-touch-icon.png'));
  events.fetch({request:{method:'GET',url:'https://example.github.io/autre/'}});
});
