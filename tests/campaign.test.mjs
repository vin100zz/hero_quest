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
     relics,owns,charged,discover,relicBlock,afterEffects,castDread,mindTest,handleTrap,attackDice,resolveCombat,
     reveal,woundEnemy,checkGoals,finishQuest,trapAt,hazards,dread,searchBlock,powers,save,
     enter(z){s.pos[0]=roomCell(z);reveal(s.pos[0])}};
  }
  setup(stub,'test')`,{stub,window:{localStorage},ResizeObserver:class{},crypto:{getRandomValues:a=>a.fill(5)}});
}
test('Du guet à l’escalier en ouvrant les portes, achat puis départ hors ligne',()=>{
  const store=new Map(),g=boot(store);
  g.go('route','begin','close','walk','advance','door83186','door69326','t114','attack','roll','advance','pass','search','loot');
  assert.equal(g.latest.gold,25);assert.equal(g.latest.carrying,true);
  assert.ok(g.latest.pending[0].discovery);assert.equal(g.latest.pending[0].icon,'flask');
  const h=boot(store);h.go('resume','advance','walk','advance','t246');
  assert.equal(h.modal,'win');assert.equal(h.latest.gold,125);
  h.go('armory','aisle-armor','view-helm','buy');
  const next=boot(store);next.go('armory','depart');
  assert.equal(next.s.chapter,1);assert.equal(next.s.gold,0);assert.ok(next.s.gear.worn.includes('helm'));
  assert.ok(next.charged('flask'));assert.ok(!next.owns('moor'));
  assert.ok(next.s.entry.gear.worn.includes('helm'));assert.equal(next.modal,'brief');
});
test('Les 14 plans sont accessibles, les objectifs se valident et les primes ne se cumulent pas',()=>{
  const g=boot();g.go('route','begin');
  assert.equal(g.campaign.length,14);
  assert.equal(new Set(g.relics.map(r=>r.key)).size,14);
  assert.equal(new Set(g.campaign.map(q=>q.title)).size,14);
  let balance=0;
  for(const [index,q] of g.campaign.entries()){
    const s=g.s;assert.equal(s.chapter,index);assert.ok(g.validGame(s),q.title);
    assert.equal(s.relics.count,index);assert.ok(!g.owns(g.relics[index].key));
    assert.ok(!g.discover(999));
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
    const r=g.relics[index];assert.equal(g.owns(r.key),r.room!==null);
    g.enter(q.start);assert.ok(g.finishQuest());assert.equal(g.finishQuest(),false);
    assert.equal(s.relics.count,index+1);assert.ok(g.owns(r.key));
    assert.equal(g.discover(r.room),null);
    balance+=q.fee;
    assert.equal(s.gold,balance);assert.ok(g.validGame(s));
    g.go('armory','depart');
  }
  assert.equal(g.modal,'epilogue');assert.equal(g.s.chapter,13);
  g.go('leave');assert.equal(g.s.chapter,undefined);assert.equal(g.latest.gold,balance);
  assert.equal(g.latest.relics.count,14);
});
test('Une défaite après rechargement restaure le paquetage initial, sans conserver le butin',()=>{
  const db=new Map(),g=boot(db);g.go('route','begin','close');
  g.woundEnemy(4,1);g.enter(4);g.go('search','loot','advance');
  g.enter(21);g.finishQuest();g.go('armory','view-helm','buy','depart','close');
  g.woundEnemy(5,1);g.enter(0);g.go('search','loot','advance');assert.ok(g.owns('moor'));
  g.s.gold=999;g.s.tools=true;g.s.gear.worn=[];g.s.life[0]=0;g.s.declined=true;g.save();
  const h=boot(db);h.go('retry');
  assert.equal(h.s.chapter,1);assert.equal(h.s.gold,0);assert.equal(h.s.tools,false);
  assert.ok(h.owns('flask'));assert.ok(!h.owns('moor'));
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

// Partie libre après l’épilogue. Les lancers contrôlés donnent toujours un 6.
function complete(hero=0,store=new Map()){
  const g=boot(store);
  g.go('pick'+hero,'new');
  if(hero===2)g.go('group-air','group-earth','group-water','ready');
  g.s.relics.count=14;
  g.meet=(n,x=13,y=9)=>{g.s.met.push(n);g.s.pos[n]=g.id(x,y)};
  g.use=(k,...keys)=>g.go('bag','relics','relic-'+k,...keys);
  return g;
}
test('Migration des anciennes fouilles et validation des charges',()=>{
  const store=new Map(),g=boot(store);
  g.go('route','begin','close');g.woundEnemy(4,1);g.enter(4);g.go('search','loot');
  const record=JSON.parse(store.get('test'));
  delete record.game.relics;delete record.game.entry.relics;
  store.set('test',JSON.stringify(record));
  const h=boot(store);h.go('resume','advance');assert.equal(h.s.relics.count,1);
  assert.equal(h.s.entry.relics.count,0);
  for(const used of [['flask','flask'],['moor'],['prism'],['fake']]){
    assert.ok(!h.validGame({...h.s,relics:{count:1,used}}));
  }
  assert.ok(!h.validGame({...h.s,relics:{count:14,used:[]}}));
});
test('Gourde hors action, charge persistante et recharge lors du départ suivant',()=>{
  const store=new Map(),g=complete(0,store);
  g.use('flask','invoke');assert.ok(g.charged('flask'));
  g.s.life[0]=5;g.s.act=false;g.go('invoke');
  assert.equal(g.latest.life[0],7);assert.equal(g.latest.act,false);
  const h=boot(store);h.go('resume','advance','bag','relics','relic-flask','invoke');
  assert.equal(h.s.life[0],7);assert.ok(!h.charged('flask'));
  h.s.carrying=true;h.finishQuest();h.go('armory','depart');
  assert.ok(h.charged('flask'));assert.equal(h.s.life[0],8);
});
test('Ancre seulement après la mission, sans ennemi visible et avec escalier libre',()=>{
  const g=complete();g.s.pos[0]=g.id(10,9);
  g.use('moor','invoke');assert.ok(!g.s.crystal);
  g.s.carrying=true;g.meet(4,11,9);g.go('invoke');assert.ok(g.charged('moor'));
  g.woundEnemy(4,1);g.go('invoke');
  assert.equal(g.modal,'win');assert.equal(g.s.gold,150);assert.equal(g.s.pos[0],g.stairs());
});
test('Prisme, sceau et harnais appliquent leurs effets sans nouvelle action',()=>{
  const g=complete();g.go('search','traps','advance');
  assert.equal(g.s.secrets.length,1);assert.equal(g.s.act,false);
  g.s.gear.stock.plate=1;g.s.gear.worn.push('plate');
  g.go('pass','walk','advance');assert.equal(g.s.movement.length,2);
  g.s.tools=true;g.s.pos[0]=g.id(13,8);const p=g.id(14,8);
  g.handleTrap(p,'disarm');assert.ok(g.s.spent.includes(p));assert.ok(!g.charged('seal'));
  assert.equal(g.s.life[0],8);assert.equal(g.s.act,false);
});
test('Le gant protège l’épée. L’écu prévient un point du premier coup uniquement',()=>{
  const g=complete();g.meet(7);g.castDread(7,'rust');
  assert.ok(!g.charged('mitt'));assert.ok(g.s.gear.worn.includes('broad'));
  g.resolveCombat(7,0);assert.equal(g.s.life[0],6);assert.ok(g.s.pending.at(-1).ward);
  g.resolveCombat(7,0);assert.equal(g.s.life[0],3);
});
test('Pointe, lanterne et cloche distinguent les cibles et les lignes de vue',()=>{
  const g=complete();g.meet(5);g.meet(4,11,9);g.meet(10,14,9);
  assert.equal(g.attackDice(5),4);assert.equal(g.attackDice(4),3);
  g.use('lamp','invoke');assert.equal(g.s.life[5],0);assert.equal(g.s.life[4],1);
  assert.equal(g.s.life[10],1);assert.equal(g.s.act,false);
  g.go('advance');g.use('bell','ring-4');assert.ok(g.charged('bell'));
  g.s.act=true;g.go('ring-11');assert.ok(g.charged('bell'));
  g.go('ring-4');assert.equal(g.s.life[4],0);assert.equal(g.s.act,false);
  assert.ok(!g.charged('bell'));assert.ok(g.validGame(g.s));
});
test('Encrier réservé aux sorts achevés, sept dés du diapason et protection de la résine',()=>{
  const g=complete(2);g.s.magic.used=['skin','waterHeal'];g.s.magic.effects=['skin'];
  g.use('ink','rewrite-skin');assert.ok(g.charged('ink'));
  g.go('rewrite-waterHeal');assert.equal(g.s.magic.used.length,1);assert.ok(g.validGame(g.s));
  assert.equal(g.s.act,true);g.go('advance');g.meet(9);
  g.castDread(9,'inferno');assert.equal(g.s.life[0],4);
  assert.ok(g.s.magic.effects.includes('skin'));
  g.mindTest('fear');assert.equal(g.s.pending.at(-1).values.length,7);assert.ok(g.validGame(g.s));
});
test('Le médaillon permet un seul retour à la vie, même à la reprise',()=>{
  const store=new Map(),g=complete(0,store);g.s.life[0]=0;g.save();
  const h=boot(store);h.go('resume');assert.equal(h.modal,'revive');
  h.go('revive-medal','advance');assert.equal(h.latest.life[0],8);
  h.s.life[0]=0;h.afterEffects();assert.equal(h.modal,'loss');
});
