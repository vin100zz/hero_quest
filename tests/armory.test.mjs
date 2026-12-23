import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script=readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const engine=script.slice(script.indexOf('const shapes='),script.indexOf(" el.addEventListener('click',e=>{const b="))
  .replace(/ function render\(\)\{[\s\S]*? function doAction/,' function render(){cam.size=47} function doAction');

function game(hero=0,...rolls){
  const stub={addEventListener(){},querySelector(){return null}};
  const crypto={getRandomValues(a){assert.ok(rolls.length,'Jet supplémentaire');a[0]=rolls.shift()-1}};
  const localStorage=new Map();
  localStorage.getItem=k=>localStorage.get(k);
  localStorage.setItem=(k,v)=>localStorage.set(k,v);
  localStorage.removeItem=k=>localStorage.delete(k);
  return runInNewContext(engine+`
    slot=createSlot('test');
    lens={clientWidth:390,clientHeight:410};
    selected=chosen;draft=['air','earth','water'].slice(0,heroes[selected].groups||0);startGame();
    return {get s(){return s},get modal(){return modal},get latest(){return slot.read()},
      attackDice,defenceDice,weapon,quantity,targets,castDread,validGame,id,canDisarm,resolveCombat,
      actions(...keys){keys.forEach(doAction)},
      load(data){restore({privateContent:{test:data}})},
      visit(gold=0){
        s.gold=gold;s.life[4]=s.life[5]=0;s.pos[4]=s.pos[5]=-1;
        ['search','loot','armory'].forEach(doAction);
      },
      buy(k){doAction('view-'+k);doAction('buy')},
      meet(n,x,y){s.met.push(n);s.pos[n]=id(x,y)}
    };
  }
  setup(stub,'test')`,{stub,window:{localStorage},ResizeObserver:class{},crypto,chosen:hero});
}
test('Les achats sont réservés au retour à l’escalier, même avec assez d’or',()=>{
  const g=game(0,2,1);g.s.gold=300;
  g.actions('bag','armory');g.buy('helm');
  assert.equal(g.s.gold,300);assert.equal(g.quantity('helm'),0);
  g.actions('backshop','bag','close');
  g.s.life[4]=g.s.life[5]=0;g.s.pos[0]++;
  g.actions('search','loot','advance');
  assert.ok(g.s.carrying);assert.ok(!g.s.crystal);assert.equal(g.s.gold,300);
  g.actions('walk','advance','t246');
  assert.equal(g.modal,'win');assert.equal(g.latest.gold,450);
  g.actions('armory','close','armory');assert.equal(g.s.gold,450);
});
test('Prix, fonds insuffisants, doubles clics et achat durable',()=>{
  const g=game();g.visit(100);
  g.buy('helm');g.actions('buy');assert.equal(g.s.gold,125);
  assert.equal(g.latest.gold,125);assert.equal(g.defenceDice(),3);
  g.buy('helm');assert.equal(g.s.gold,125);g.actions('backshop');
  g.buy('shield');assert.equal(g.quantity('shield'),0);assert.equal(g.s.gold,125);
  g.actions('backshop','close','pick1','new','group-water','ready');assert.equal(g.modal,'new');
  g.actions('close','armory','depart');
  assert.equal(g.s.hero,0);assert.equal(g.latest.gold,125);assert.equal(g.defenceDice(),3);
  assert.equal(g.s.round,1);assert.equal(g.s.life[4],1);assert.equal(g.s.crystal,false);
});
test('Trousse réutilisable et potions conservées, Nain autonome',()=>{
  const g=game();g.s.potions=2;g.visit(100);g.buy('kit');g.actions('depart');
  assert.equal(g.latest.tools,true);assert.equal(g.s.gold,0);assert.equal(g.s.potions,2);
  for(const p of [g,game(3),game()]){
    const trap=p.id(14,8);p.s.pos[0]=p.id(13,8);p.s.known.push(trap);p.s.steps=2;
    assert.equal(!!p.canDisarm(trap),p.s.tools||p.s.hero===3);
  }
});
test('Mira peut porter les brassards et le bâton. Son grimoire est renouvelé',()=>{
  const g=game(2);g.s.magic.used.push('wind');g.visit(500);
  for(const k of ['hatchet','axe','helm','shield','plate','crossbow','long']){
    g.buy(k);assert.equal(g.quantity(k),0);g.actions('backshop');
  }
  g.buy('bracers');g.buy('staff');assert.equal(g.s.gold,0);
  g.actions('depart','group-air','group-fire','group-earth','ready');
  assert.equal(g.weapon(),'Bâton');assert.equal(g.defenceDice(),3);assert.equal(g.s.magic.used.length,0);
  assert.equal(g.latest.magic.groups.length,3);assert.ok(g.s.magic.groups.includes('fire'));
});
test('Une seule arme et une seule armure. Une arme à deux mains range le bouclier',()=>{
  const g=game();g.visit(2400);
  for(const k of ['shield','helm','chain','plate'])g.buy(k);
  assert.equal(g.defenceDice(),6);assert.ok(!g.s.gear.worn.includes('chain'));
  g.buy('axe');assert.equal(g.defenceDice(),5);assert.equal(g.attackDice(),4);
  g.actions('pack','wear-shield');assert.equal(g.defenceDice(),5);
  g.actions('wear-broad','wear-shield','wear-chain');assert.equal(g.defenceDice(),5);
  assert.equal(g.attackDice(),3);assert.ok(g.validGame(g.s));
  g.s.gear.worn.push('plate');assert.ok(!g.validGame(g.s));
});
test('Armure de plates, Vent vif, Peau de roc et sauvegarde des sept dés de défense',()=>{
  const g=game(1,3,1,1,2,2,2,2,2,2,2);
  g.visit(1000);for(const k of ['helm','shield','plate'])g.buy(k);
  g.actions('depart','group-earth','ready','walk');
  assert.equal(g.latest.movement.length,1);
  g.actions('advance','bag','wear-plate','close');assert.equal(g.defenceDice(),6);
  g.actions('pass');g.s.magic.effects=['skin'];g.s.magic.used=['skin'];
  g.meet(4,13,9);g.actions('pass');assert.equal(g.latest.pending[0].defence.length,7);
  const wind=game(1,5,6);wind.visit(700);wind.buy('plate');
  wind.actions('depart','group-air','ready','book','spell-wind','self','advance','walk');
  assert.equal(wind.latest.movement.length,2);
});
test('La diagonale dépend de l’arme et le tir respecte les obstacles et le contact',()=>{
  const g=game();g.visit(650);g.buy('long');g.buy('crossbow');g.buy('staff');g.actions('depart');
  g.meet(4,13,9);g.meet(5,13,10);g.meet(6,14,9);
  assert.deepEqual([...g.targets()],[4,5]);
  g.actions('bag','wear-broad');assert.deepEqual([...g.targets()],[4]);
  g.actions('wear-long');assert.deepEqual([...g.targets()],[4,5]);
  g.actions('wear-crossbow');assert.deepEqual([...g.targets()],[5]);
  g.s.pos[4]=g.id(10,9);assert.ok(g.targets().includes(6));
  g.s.rubble.push(g.id(13,9));assert.ok(!g.targets().includes(6));
  g.s.pos[6]=g.id(12,6);assert.ok(!g.targets().includes(6));
});
test('Un monstre au contact peut toujours frapper un héros qui porte l’arbalète',()=>{
  const g=game(0,1,1,2,2);g.visit(200);g.buy('crossbow');g.actions('depart');
  g.meet(4,13,9);assert.equal(g.targets().length,0);
  g.actions('pass');assert.equal(g.latest.pending[0].attacker,4);
});
test('Le lancer consomme une seule arme, même raté. Le contact ne la consomme pas',()=>{
  const g=game(3,2,2,2,2,2,2);
  g.visit(50);g.buy('hatchet');g.actions('depart');g.meet(4,13,9);
  g.actions('attack','roll');assert.equal(g.quantity('hatchet'),2);
  g.actions('advance');g.s.act=true;g.s.pos[4]=g.id(14,9);
  g.actions('attack','roll');assert.equal(g.quantity('hatchet'),1);assert.equal(g.s.act,false);
  g.actions('advance');g.s.act=true;g.actions('attack','roll');
  assert.equal(g.quantity('hatchet'),0);assert.equal(g.weapon(),'Mains nues');
  assert.equal(g.latest.pending[0].attack.length,2);
});
test('Rouille détruit seulement l’épée active et ne se répète pas à la reprise',()=>{
  const g=game();g.visit(200);g.buy('long');g.actions('depart');g.meet(7,13,9);
  assert.ok(g.castDread(7,'rust'));assert.equal(g.quantity('long'),0);
  g.actions('advance','bag','wear-broad');assert.equal(g.weapon(),'Épée large');
  const q=game();q.load(g.latest);assert.equal(q.attackDice(),3);
  const old=g.latest;delete old.gear;old.tools=true;q.load(old);
  assert.equal(q.weapon(),'Mains nues');assert.ok(q.s.tools);
});
test('Les objets inconnus, les quantités invalides et les équipements impossibles sont refusés',()=>{
  const g=game();
  for(const gear of [
    {stock:{fake:1},worn:[]},{stock:{broad:-1},worn:[]},{stock:{},worn:['long']},
    {stock:{axe:1,shield:1},worn:['axe','shield']},{stock:{staff:1},worn:['staff','staff']}
  ])assert.ok(!g.validGame({...g.s,gear}));
});
