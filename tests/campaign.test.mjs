import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script=readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const engine=script.slice(script.indexOf('const shapes='),script.indexOf(" el.addEventListener('click',e=>{const b="))
  .replace(/ function render\(\)\{[\s\S]*? function doAction/,' function render(){cam.size=47} function doAction');
function boot(store=new Map()){
  const stub={addEventListener(){},querySelector(){return null}};
  const localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  return runInNewContext(engine+`
   slot=createSlot('test');lobby=true;lens={clientWidth:390,clientHeight:410};
   restore({privateContent:{test:slot.read()}});
   return {get s(){return s},get modal(){return modal},get latest(){return slot.read()},
     go(...keys){keys.forEach(doAction)},id,zone,paths,doors,validGame,quest,campaign,roomCell,stairs,goalDone,
     reveal,woundEnemy,checkGoals,finishQuest,trapAt,hazards,dread,searchBlock,powers,save,
     enter(z){s.pos[0]=roomCell(z);reveal(s.pos[0])}};
  }
  setup(stub,'test')`,{stub,window:{localStorage},ResizeObserver:class{},crypto:{getRandomValues:a=>a.fill(5)}});
}
test('Du guet à l’escalier en ouvrant les portes, achat puis départ hors ligne',()=>{
  const store=new Map(),g=boot(store);
  g.go('route','begin','close','walk','advance','door83186','door69326','t114','attack','roll','advance','pass','search','loot');
  assert.equal(g.latest.gold,25);assert.equal(g.latest.carrying,true);
  const h=boot(store);h.go('resume','advance','walk','advance','t246');
  assert.equal(h.modal,'win');assert.equal(h.latest.gold,125);
  h.go('armory','aisle-armor','view-helm','buy');
  const next=boot(store);next.go('armory','depart');
  assert.equal(next.s.chapter,1);assert.equal(next.s.gold,0);assert.ok(next.s.gear.worn.includes('helm'));
  assert.ok(next.s.entry.gear.worn.includes('helm'));assert.equal(next.modal,'brief');
});
test('Les 14 plans sont accessibles, les objectifs se valident et les primes ne se cumulent pas',()=>{
  const g=boot();g.go('route','begin');
  assert.equal(g.campaign.length,14);
  assert.equal(new Set(g.campaign.map(q=>q.title)).size,14);
  let balance=0;
  for(const [index,q] of g.campaign.entries()){
    const s=g.s;assert.equal(s.chapter,index);assert.ok(g.validGame(s),q.title);
    assert.equal(s.gold,balance);assert.equal(s.life[0],8);assert.equal(s.round,1);
    assert.equal(s.met.length,0);assert.equal(s.seen.some(p=>g.zone[p]!==q.start),false);
    assert.equal(new Set(s.pos.filter(p=>p>=0)).size,q.foes.length+1);
    assert.equal(g.finishQuest(),false);
    g.go('close');
    // Carte entièrement révélée pour la preuve d'accessibilité sans portes secrètes.
    const seen=s.seen;
    s.seen=g.zone.map((_,i)=>i);s.open=g.doors.filter(d=>!d.secret).map(d=>d.key);
    const paths=g.paths(g.stairs(),q.traps.filter(p=>g.trapAt(p)==='rock'));
    for(const z of Object.keys(q.loot))assert.ok(paths.has(g.roomCell(+z)),q.title+' / coffre '+z);
    for(const p of q.traps)assert.ok(g.hazards.has(p)&&g.trapAt(p));
    for(let n=4;n<s.pos.length;n++){
      assert.ok(paths.has(s.pos[n]),q.title);
      assert.ok(!q.traps.includes(s.pos[n]),'Piège sous un monstre · '+q.title);
      for(const k of g.powers(n))assert.ok(g.dread[k]);
    }
    assert.ok(!q.traps.includes(g.stairs()),'Départ dangereux · '+q.title);
    s.seen=seen;s.open=[];
    // Résoudre les rencontres isolément puis exercer les vraies actions de fouille.
    for(let n=4;n<s.pos.length;n++)g.woundEnemy(n,s.life[n]);
    for(const goal of q.goals){
      const [kind,key]=goal;
      if(kind==='scout')for(let z=0;z<=key;z++)g.reveal(g.roomCell(z));
      if(kind==='loot'||kind==='secret'){
        g.enter(key);s.act=true;
        g.go('search',kind==='loot'?'loot':'secrets','advance');
        if(kind==='loot'){
          balance+=q.loot[key][1];
          s.act=true;assert.ok(g.searchBlock('loot'));
        }
      }
      assert.ok(g.goalDone(goal),q.title+' · '+goal);
    }
    assert.ok(s.carrying,q.title);
    g.enter(q.start);assert.ok(g.finishQuest());assert.equal(g.finishQuest(),false);
    balance+=q.fee;
    assert.equal(s.gold,balance);assert.ok(g.validGame(s));
    g.go('armory','depart');
  }
  assert.equal(g.modal,'epilogue');assert.equal(g.s.chapter,13);
  g.go('leave');assert.equal(g.s.chapter,undefined);assert.equal(g.latest.gold,balance);
});
test('Une défaite après rechargement restaure le paquetage initial, sans conserver le butin',()=>{
  const db=new Map(),g=boot(db);g.go('route','begin','close');
  g.woundEnemy(4,1);g.enter(4);g.go('search','loot','advance');
  g.enter(21);g.finishQuest();g.go('armory','view-helm','buy','depart','close');
  g.s.gold=999;g.s.tools=true;g.s.gear.worn=[];g.s.life[0]=0;g.save();
  const h=boot(db);h.go('retry');
  assert.equal(h.s.chapter,1);assert.equal(h.s.gold,0);assert.equal(h.s.tools,false);
  assert.equal(h.s.life[0],8);assert.ok(h.s.gear.worn.includes('helm'));assert.equal(h.s.looted.length,0);
});
test('Les choix du mage sont renouvelés et une campagne ne remplace jamais une partie sans confirmation',()=>{
  const db=new Map(),g=boot(db);g.go('new','pause','menu','pick2','route','begin','group-water','group-fire','group-air','ready');
  assert.equal(g.modal,'new');assert.equal(g.latest.chapter,undefined);
  g.go('reset','close');assert.equal(g.s.chapter,0);
  g.s.magic.used.push('wind');g.woundEnemy(4,1);g.enter(4);g.go('search','loot','advance');
  g.enter(21);g.finishQuest();g.go('armory','depart','group-air','group-earth','group-fire','ready');
  assert.equal(g.latest.chapter,1);assert.equal(g.latest.hero,2);assert.equal(g.s.magic.used.length,0);
  assert.ok(g.s.magic.groups.includes('earth'));assert.equal(g.s.gold,125);
});
test('Un chapitre inconnu ou un paquetage de départ invalide ne peut pas être chargé',()=>{
  const g=boot();g.go('route','begin');
  for(const chapter of [14,-1,0.5,'1',null])assert.equal(g.validGame({...g.s,chapter}),false);
  g.s.entry.gold=-1;assert.equal(g.validGame(g.s),false);
});
