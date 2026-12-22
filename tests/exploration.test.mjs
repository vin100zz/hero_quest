import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Run the offline game without a browser. Substitute only the view and the
// source of random bytes. Each scenario gets independent quest state.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const logic = script.slice(script.indexOf('const shapes='), script.indexOf(" el.addEventListener('click',e=>{const b="))
  .replace(/ function render\(\)\{[\s\S]*? function doAction/, ' function render(){} function doAction');
function game(...bytes) {
  const crypto = { getRandomValues(buf) {
    assert.ok(bytes.length, 'Tirage inattendu');
    buf[0]=bytes.shift();
    return buf;
  }};
  const stub = { addEventListener(){}, querySelector(){return null} };
  const api=runInNewContext(logic+`
    lens={clientWidth:390,clientHeight:410}; cam.size=47;
    s.life[0]=6; // Scénarios de la quête initiale avec Lyra déjà blessée.
    return {s,id,graph,zone,paths,doors,searchBlock,visible,reveal,travel,decorations,
      targets,reach,trigger,opponents,resolveCombat,get modal(){return modal},
      run(...actions){for(const key of actions)doAction(key)}};
  }
  setup(stub,'test')`, {crypto,stub,window:{},ResizeObserver:class {}});
  api.here=(x,y)=>{api.s.pos[0]=api.id(x,y);api.reveal(api.s.pos[0])};
  return api;
}

test('Un monstre hors de la salle ne bloque que les recherches à vue',()=>{
  const g=game();
  g.s.pos[4]=g.id(12,6);
  g.s.met=[4];
  assert.equal(g.searchBlock('traps'),'');
  g.s.open.push(g.doors.find(d=>d.a===g.id(12,7)).key);
  assert.equal(g.searchBlock('traps'),'Monstre en vue');
  assert.equal(g.searchBlock('secrets'),'Monstre en vue');
  assert.equal(g.searchBlock('loot'),'');
  g.s.pos[4]=g.id(15,9);
  assert.equal(g.searchBlock('loot'),'Monstre dans la salle');
  g.here(12,6);
  assert.equal(g.searchBlock('loot'),'Uniquement dans une salle');
});

test('Le passage secret reste invisible puis fermé jusqu’à son ouverture',()=>{
  const g=game(5,5);
  const d=g.doors.find(d=>d.secret&&d.a===g.id(11,12));
  const seen=new Set(g.s.seen),door='door'+d.key;
  assert.equal(g.decorations(seen).includes(door),false);
  g.run('search','secrets','advance');
  assert.equal(g.decorations(seen).includes(door),true);
  assert.equal(g.s.open.length,0);
  assert.equal(g.s.act,false);
  assert.equal(g.s.known.length,0);
  g.run('walk','advance',door);
  assert.ok(g.s.open.includes(d.key));
  assert.ok(g.s.seen.includes(d.a));
});

test('Le trésor ordinaire ne peut pas être repris et ne condamne pas le cristal',()=>{
  const g=game(0);
  g.run('search','loot','advance','pass');
  assert.equal(g.s.gold,10);
  assert.equal(g.s.deck.length,23);
  assert.ok(g.searchBlock('loot'));
  g.s.life[4]=g.s.life[5]=0;
  g.run('search','loot');
  assert.equal(g.modal,'win');
  assert.equal(g.s.crystal,true);
});

test('Une potion est consommable et un piège de pioche retourne dans le paquet',()=>{
  const g=game(9,20);
  g.run('search','loot','advance','bag','drink','advance');
  assert.equal(g.s.life[0],8);
  assert.equal(g.s.potions,0);
  g.here(7,2);
  g.run('pass','search','loot','advance');
  assert.equal(g.s.life[0],7);
  assert.equal(g.s.deck.length,23);
});

test('Un monstre errant attaque immédiatement et laisse le mouvement disponible',()=>{
  const g=game(14,0,0,3,3);
  g.run('search','loot');
  assert.equal(g.s.pending.length,2);
  assert.equal(g.s.pending[1].attacker,6);
  assert.ok(g.targets().includes(6));
  assert.equal(g.s.life[0],4);
  assert.equal(g.s.deck.length,24);
  g.run('advance','advance');
  assert.equal(g.s.movement,null);
  assert.equal(g.s.act,false);
});

test('Marcher sur des oubliettes cachées coupe le chemin et réduit les dés de combat',()=>{
  const g=game(0,0,1,1);
  const pit=g.id(11,10);
  g.s.steps=5;
  assert.ok(g.reach().includes(pit));
  assert.equal(g.s.known.length,0);
  g.travel([g.id(12,10),pit,g.id(10,10)]);
  assert.equal(g.s.pos[0],pit);
  assert.equal(g.s.life[0],5);
  g.run('advance');
  assert.equal(g.s.round,2);
  g.resolveCombat(0,5);
  assert.equal(g.s.pending[0].attack.length,2);
});

test('Une lance esquivée laisse les pas restants, un crâne termine le tour',()=>{
  for(const byte of [0,1,3]){
    const g=game(byte);
    g.here(13,8);g.s.steps=3;
    const p=g.id(14,8);
    g.travel([p]);
    g.run('advance');
    assert.ok(g.s.spent.includes(p));
    assert.equal(g.s.round,byte===0?2:1);
    assert.equal(g.s.steps,byte===0?0:2);
    assert.equal(g.s.life[0],byte===0?5:6);
  }
});

test('Un saut coûte deux pas et ne désarme pas le piège',()=>{
  const g=game(1);
  g.here(12,10);g.s.steps=3;
  const p=g.id(11,10),landing=g.id(10,10);
  g.run('search','traps','advance','t'+p,'jump'+landing,'advance');
  assert.equal(g.s.pos[0],landing);
  assert.equal(g.s.steps,1);
  assert.ok(!g.s.spent.includes(p));
});

test('Éboulement sans défense, choix du repli puis blocage de la case',()=>{
  const g=game(0,1,2);
  g.here(10,3);g.s.steps=2;
  g.s.life[5]=0;
  const p=g.id(10,2);
  g.travel([p]);g.run('advance');
  assert.equal(g.s.life[0],4);
  assert.equal(g.modal,'escape');
  assert.equal(g.s.escape.length,2);
  g.run('exit'+g.id(10,1));
  assert.equal(g.s.round,2);
  assert.ok(!g.paths(g.s.pos[0]).has(p));
});

test('Un coffre piégé interrompt le tour, puis livre une seule fois son trésor spécial',()=>{
  const g=game();
  g.s.life[5]=0;g.here(10,3);
  g.run('search','loot','advance');
  assert.equal(g.s.life[0],5);
  assert.equal(g.s.round,2);
  assert.equal(g.s.gold,0);
  g.run('search','loot','advance','pass');
  assert.equal(g.s.gold,50);
  assert.ok(g.searchBlock('loot'));
});

test('La trousse et une nouvelle action sont nécessaires pour désamorcer un coffre',()=>{
  const g=game(5,5,3);
  g.s.life[5]=0;g.here(10,3);
  const p=g.id(9,3);
  g.run('search','traps','advance','pass','walk','advance','t'+p);
  g.s.tools=false;g.run('disarm');
  assert.equal(g.s.spent.length,0);
  g.s.tools=true;g.run('disarm','advance');
  assert.ok(g.s.spent.includes(p));
  assert.equal(g.s.act,false);
  g.run('pass','search','loot','advance');
  assert.equal(g.s.life[0],6);
  assert.equal(g.s.gold,50);
});

test('Un échec de saut sur une lance ne fait perdre qu’un PV et termine le tour',()=>{
  const g=game(0);
  g.here(13,8);g.s.steps=2;
  const p=g.id(14,8),landing=g.id(15,8);
  g.run('search','traps','advance','t'+p,'jump'+landing,'advance','advance');
  assert.equal(g.s.pos[0],p);
  assert.equal(g.s.life[0],5);
  assert.equal(g.s.round,2);
  assert.ok(g.s.spent.includes(p));
});

test('Une potion à zéro PV sauve Lyra sans éviter la fin de tour imposée',()=>{
  const g=game();
  g.s.life[0]=1;g.s.potions=1;g.s.steps=3;
  g.travel([g.id(12,10),g.id(11,10)]);
  g.run('advance');
  assert.equal(g.modal,'revive');
  g.run('drink','advance');
  assert.equal(g.s.life[0],4);
  assert.equal(g.s.potions,0);
  assert.equal(g.s.round,2);
});

test('Le passage d’un monstre sur une case piégée ne révèle ni ne déclenche le piège',()=>{
  const g=game(1,1);
  g.s.met=[4];g.s.pos[4]=g.id(10,10);
  g.here(12,10);
  g.run('pass','advance');
  assert.equal(g.s.pos[4],g.id(11,10));
  assert.equal(g.s.life[4],1);
  assert.equal(g.s.pits.length,0);
  assert.equal(g.s.known.length,0);
});
