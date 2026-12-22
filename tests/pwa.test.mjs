import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const script = read('index.html').split('<script>')[1].split('</script>')[0];
const logic = script.slice(script.indexOf('const shapes='), script.indexOf(" el.addEventListener('click',e=>{const b="))
  .replace(/ function render\(\)\{[\s\S]*? function doAction/, ' function render(){} function doAction');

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
      showLobby(){lobby=true;modal=''},hero,resolveCombat,canDisarm,handleTrap};
  }
  setup(stub,'test')`, {stub,crypto,window:{localStorage:storage},ResizeObserver:class {}});
}
function memory(){
  const entries = new Map();
  return {getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
}

test('Chaque héros conserve ses PV et utilise les dés de sa classe',()=>{
  for(const [id,role,hp,attack] of [[0,'Barbare',8,3],[1,'Elfe',6,2],[2,'Enchanteur',4,1],[3,'Nain',7,2]]){
    const storage=memory();
    const player=open(storage);
    player.showLobby();player.run('pick'+id);
    assert.equal(storage.getItem('partie'),undefined);
    player.run('new');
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
  player.game.life[0]=4;
  player.run('bag');player.run('heal');
  assert.equal(player.game.life[0],6);assert.equal(player.game.act,false);
  const loaded=open(storage);
  loaded.run('advance');loaded.run('pass');loaded.game.life[0]=5;
  loaded.run('bag');loaded.run('heal');
  assert.equal(loaded.game.life[0],5);
});

test('Éclair exige une cible visible et son effet est conservé sans double dégât',()=>{
  const storage=memory(),player=open(storage);
  player.showLobby();player.run('pick2');player.run('new');
  player.run('bag');player.run('aimBolt');
  assert.equal(player.modal,'bag');
  player.game.met=[4];player.game.pos[4]=player.id(14,9);
  player.run('aimBolt');player.run('bolt4');
  const loaded=open(storage);
  assert.equal(loaded.game.life[4],0);assert.equal(loaded.game.pos[4],-1);
  assert.equal(loaded.game.bolted,true);assert.equal(loaded.game.act,false);
  assert.equal(loaded.game.pending.length,1);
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
