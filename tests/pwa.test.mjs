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
    return {get game(){return s},get modal(){return modal},slot,save,run:doAction,trigger,id};
  }
  setup(stub,'test')`, {stub,crypto,window:{localStorage:storage},ResizeObserver:class {}});
}
function memory(){
  const entries = new Map();
  return {getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
}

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
  recovered.run('advance');recovered.run('new');recovered.run('reset');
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
