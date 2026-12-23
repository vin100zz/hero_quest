import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script=readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const engine=script.slice(script.indexOf('const shapes='),script.indexOf(" el.addEventListener('click',e=>{const b="))
  .replace(/ function render\(\)\{[\s\S]*? function doAction/,' function render(){cam.size=47} function doAction');
function quest(...faces){
  const stub={addEventListener(){},querySelector(){return null}};
  const crypto={getRandomValues(a){assert.ok(faces.length,'Jet supplémentaire');a[0]=faces.shift()-1}};
  return runInNewContext(engine+`
    lens={clientWidth:390,clientHeight:0};startGame();
    return {s,id,zone,doors,profiles,graph,validGame,kindOf,nameOf,monster,powers,spawn,reveal,paths,targets,kitFor,
      attackDice,weapon,spellTargets,availableDread,castDread,chooseDread,activateMonster,opponents,beginHeroTurn,
      mindTest,controlledMove,reinforcements,resolveCombat,dread,visible,get modal(){return modal},
      run:doAction,restoreGame:data=>restore({privateContent:{test:data}}),get current(){return s}};
  }
  setup(stub,'test')`,{stub,window:{},ResizeObserver:class{},crypto});
}
function meet(g,n,x=14,y=9){
  g.s.pos[n]=g.id(x,y);g.s.met.push(n);
}
test('Les huit familles ont leur profil, un emplacement accessible et douze cartes uniques',()=>{
  const g=quest(),s=g.s;
  assert.deepEqual([...s.kinds].map((k,i)=>{
    const m=g.monster(i+4);return [m.move,m.attack,m.defence,m.hp,m.mind];
  }),[[10,2,1,1,1],[6,2,2,1,0],[8,3,2,1,2],[6,3,3,2,3],[7,4,4,3,3],[6,4,5,3,4],[5,2,3,1,0],[4,3,4,2,0]]);
  const spells=[...s.kinds].flatMap(k=>[...g.powers(k)]);
  assert.deepEqual(spells.sort(),Object.keys(g.dread).sort());assert.equal(spells.length,12);
  assert.equal(s.met.length,0);
  for(let n=4;n<12;n++){
    const p=s.pos[n];assert.ok(!s.seen.includes(p));g.reveal(p);assert.ok(s.met.includes(n));
  }
  s.seen=g.zone.map((_,i)=>i);s.open=g.doors.filter(d=>!d.secret).map(d=>d.key);
  const reachable=g.paths(s.pos[0]);
  for(const p of s.pos.slice(4))assert.ok(reachable.has(p),'Inaccessible '+p);
});
test('Les anciennes parties gardent les gobelins errants et les deux gardiens',()=>{
  const g=quest();
  const legacy=JSON.parse(JSON.stringify(g.s));delete legacy.kinds;delete legacy.terror;
  legacy.pos.length=legacy.life.length=6;
  legacy.pos.push(g.id(12,8));legacy.life.push(1);legacy.met=[6];
  assert.ok(g.validGame(legacy));g.restoreGame(legacy);
  assert.equal(g.nameOf(6),'Gobelin errant');assert.equal(g.monster(6).attack,2);assert.equal(g.powers(6).length,0);
});
test('L’IA ne voit ni ne traverse les portes fermées. Pas de frappe en diagonale',()=>{
  const g=quest();meet(g,7,12,6);
  assert.equal(g.castDread(7,'rust'),false);g.activateMonster(7);
  assert.equal(g.s.pos[7],g.id(12,6));assert.equal(g.s.pending.length,0);
  g.s.pos[7]=g.id(13,8);assert.ok(!g.targets().includes(7));
});
test('Un zombie avance de cinq cases au maximum et ne partage pas sa case',()=>{
  const g=quest();
  g.s.pos[0]=g.id(1,0);g.reveal(g.s.pos[0]);meet(g,10,10,0);meet(g,4,5,0);
  g.activateMonster(10);assert.equal(g.s.pos[10],g.id(6,0));
  assert.equal(g.s.pending.length,0);
});
test('Une action de magie remplace la frappe. Rouille épargne la dague',()=>{
  const g=quest();meet(g,7,13,9);
  g.activateMonster(7);assert.equal(g.s.pending.length,1);assert.equal(g.s.pending[0].title,'Rouille');
  assert.equal(g.attackDice(),1);assert.equal(g.weapon(),'Mains nues');
  assert.equal(g.castDread(7,'rust'),false);assert.equal(g.castDread(7,'fear'),false);
  const w=quest();w.s.hero=2;w.s.gear=w.kitFor(2);meet(w,7);assert.equal(w.castDread(7,'rust'),false);
});
test('Boule de feu et Tempête, résistance sur 5 ou 6 et exactement un tour perdu',()=>{
  const g=quest(5,4);meet(g,7);
  g.castDread(7,'ball');assert.equal(g.s.life[0],7);
  g.castDread(7,'tempest');g.beginHeroTurn();assert.ok(g.s.forceEnd);assert.equal(g.s.act,false);
  assert.equal(g.s.terror.effects.length,0);
});
test('Tempête de feu touche aussi les alliés mais épargne le lanceur et exclut le couloir',()=>{
  const g=quest(6,5,1,2);meet(g,9);meet(g,10,10,8);
  g.castDread(9,'inferno');assert.equal(g.s.life[0],7);assert.equal(g.s.life[9],3);
  assert.equal(g.s.life[10],0);assert.equal(g.s.pos[10],-1);
  const q=quest();q.s.pos[0]=q.id(12,6);meet(q,9,13,6);assert.ok(!q.availableDread(9,'inferno'));
});
test('Éclair suit la diagonale au-delà du héros sans franchir de mur',()=>{
  const g=quest();meet(g,8,13,8);meet(g,11,11,10);meet(g,10,10,11);
  assert.ok(g.castDread(8,'bolt'));assert.equal(g.s.life[0],6);
  assert.equal(g.s.life[11],0);assert.equal(g.s.life[10],0);
  const q=quest();meet(q,8,15,8);assert.equal(q.castDread(8,'bolt'),false);
});
test('Évasion rejoint le refuge s’il est libre sans modifier les PV',()=>{
  const g=quest();g.s.pos[0]=g.id(23,15);g.reveal(g.s.pos[0]);g.s.life[9]=1;
  assert.equal(g.chooseDread(9),'escape');g.activateMonster(9);
  assert.equal(g.s.pos[9],g.id(21,15));assert.equal(g.s.life[9],1);
});
test('Sommeil et Nuage neutralisent la défense, puis un 6 libère le héros',()=>{
  for(const [caster,k] of [[11,'sleep'],[9,'cloud']]){
    const g=quest(2,5,1,3,6,2,6);meet(g,caster);
    g.castDread(caster,k);g.resolveCombat(4,0);
    assert.equal(g.s.pending.at(-1).defence.length,0);assert.equal(g.s.life[0],6);
    g.beginHeroTurn();assert.equal(g.s.terror.effects.length,0);assert.equal(g.s.forceEnd,false);
  }
});
test('Six dés d’esprit de Mira sont sauvegardés sans second tirage',()=>{
  const g=quest(1,1,1,2,5,6);g.s.hero=2;g.s.gear=g.kitFor(2);g.s.life[0]=4;meet(g,11);
  g.castDread(11,'sleep');assert.equal(g.s.terror.effects.length,0);
  const saved=JSON.parse(JSON.stringify(g.s));assert.ok(g.validGame(saved));
  const q=quest();q.restoreGame(saved);assert.equal(q.modal,'dice');
  assert.equal(q.current.pending.at(-1).values.length,6);assert.ok(q.current.terror.used.includes('sleep'));
});
test('Peur réduit l’attaque puis se dissipe. Commandement déplace sans superposer',()=>{
  const g=quest(1,2,1,6);meet(g,8);g.castDread(8,'fear');
  g.beginHeroTurn();assert.equal(g.attackDice(),1);g.beginHeroTurn();assert.equal(g.attackDice(),3);
  const q=quest(1,2,3,1);meet(q,8,15,9);
  q.castDread(8,'command');q.controlledMove();assert.equal(q.s.pos[0],q.id(14,9));
});
test('Les deux invocations respectent les tables, les cases libres et les profils sans pouvoirs',()=>{
  for(const die of [1,2,3,4,5,6]){
    for(const [n,k] of [[6,'orcs'],[11,'dead']]){
      const g=quest(die);meet(g,n);
      assert.ok(g.castDread(n,k));
      const kinds=[...g.s.kinds.slice(8)];
      assert.deepEqual(kinds,k==='orcs'?Array(die<=3?4:die<=5?5:6).fill(6):die<=2?[5,5,5,5]:die<=4?[5,5,5,10,10]:[10,10,11,11]);
      assert.equal(new Set(g.s.pos.filter(v=>v>=0)).size,g.s.pos.length-3);
      kinds.forEach((v,i)=>{assert.equal(g.powers(12+i).length,0);assert.equal(g.s.life[12+i],g.profiles[v].hp)});
      assert.ok(g.validGame(g.s));assert.equal(g.castDread(n,k),false);
    }
  }
});
