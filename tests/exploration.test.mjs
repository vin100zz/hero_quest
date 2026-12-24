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
      treasures,legacyDeck,makeDeck,possessions,canStrike,attackDice,defenceDice,drawTreasure,furniture,furnishing,campaign,chapterSetup,hazards,bestiary,trapAt,empty,validGame,prepareBook,restore,
      targets,reach,trigger,opponents,resolveCombat,get modal(){return modal},
      run(...actions){for(const key of actions)doAction(key)}};
  }
  setup(stub,'test')`, {crypto,stub,window:{},ResizeObserver:class {}});
  api.here=(x,y)=>{api.s.pos[0]=api.id(x,y);api.reveal(api.s.pos[0])};
  return api;
}

test('Les 15 meubles laissent les portes, objectifs et figurines accessibles dans les 14 quêtes',()=>{
  const g=game(), {s,furniture,furnishing}=g;
  assert.equal(furniture.length,15);
  assert.equal(new Set(furniture.map(f=>f.room)).size,15);
  assert.equal(new Set(furniture.map(f=>f.kind)).size,11);
  assert.equal(furnishing.size,furniture.flatMap(f=>f.cells).length);
  g.bestiary(s);
  for(const p of s.pos)assert.ok(!furnishing.has(p));
  for(const d of g.doors)assert.ok(!furnishing.has(d.a)&&!furnishing.has(d.b));
  for(const f of furniture)for(const p of f.cells){
    assert.equal(g.zone[p],f.room,f.name);
    assert.ok(!g.hazards.has(p)||g.hazards.get(p)==='chest');
  }
  for(const [i,q] of g.campaign.entries()){
    g.chapterSetup(s,i);
    s.seen=Array.from(g.zone.keys());
    s.open=g.doors.filter(d=>!d.secret).map(d=>d.key);
    const routes=g.paths(s.pos[0]);
    for(const p of s.pos)if(p>=0)assert.ok(routes.has(p),q.title+' · '+p);
    for(const p of q.traps){
      assert.ok(g.hazards.has(p));
      if(g.hazards.get(p)==='chest'){
        assert.notEqual(g.zone[p],q.start);
        assert.ok(!q.goals.some(([kind,z])=>kind==='loot'&&z===g.zone[p]));
      }
    }
    for(const f of furniture){
      assert.ok(f.cells.some(p=>g.graph[p].some(v=>g.zone[v]===f.room&&routes.has(v))),q.title+' · '+f.name);
      for(const p of f.cells)assert.ok(!g.empty(p)&&!routes.has(p));
    }
  }
});

test('Le brouillard masque les meubles et examiner une salle distante ne consomme rien',()=>{
  const g=game(),f=g.furniture.find(f=>f.kind==='altar');
  const board=()=>g.decorations(new Set(g.s.seen));
  assert.ok(!board().includes(f.name));
  g.reveal(f.at);
  assert.ok(board().includes(f.name));
  assert.ok(!board().includes('piège repéré'));
  g.run('t'+f.at,'loot');
  assert.equal(g.modal,'furniture');
  assert.ok(g.s.act);
  assert.equal(g.s.gold,0);
  assert.equal(g.s.known.length,0);
});

test('Chaque meuble partage la fouille de sa salle et remet son gain une seule fois',()=>{
  for(const f of game().furniture){
    const g=game(0),{s}=g;
    s.life[5]=0;
    s.pos[0]=g.graph[f.at].find(p=>g.zone[p]===f.room&&!g.furnishing.has(p));
    g.reveal(s.pos[0]);
    if(f.trap){
      g.run('t'+f.at,'loot');
      assert.equal(s.life[0],f.trap==='rune'?4:5,f.name);
      assert.equal(s.looted.length,0);
      assert.equal(s.gold,0);
      assert.ok(s.forceEnd&&s.spent.includes(f.at));
      g.run('advance');
      assert.equal(s.round,2);
    }
    g.run('t'+f.cells.at(-1),'loot');
    assert.ok(g.validGame(s),f.name);
    assert.ok(s.looted.includes(f.room)&&!s.act,f.name);
    if(f.gift==='heal')assert.equal(s.potions,1);
    else if(f.gift==='ration')assert.equal(s.life[0],7);
    else if(f.gift==='dagger')assert.equal(s.gear.stock.dagger,1);
    else assert.equal(s.gold,f.gift==='scroll'?30:f.gift==='deck'?15:f.gift);
    g.run('advance','pass','search','loot');
    assert.equal(s.looted.length,1);
    assert.equal(g.searchBlock('loot'),'Salle déjà fouillée');
  }
});

test('Désarmer depuis le second côté du meuble reste sur place et coûte une action',()=>{
  const g=game(1),{s}=g;
  g.here(7,6);s.tools=true;
  const p=g.id(8,7);
  g.run('search','inspect','traps','advance','pass');
  assert.ok(s.known.includes(p));
  assert.equal(g.searchBlock('loot'),'Désarme le meuble');
  g.run('t'+p,'disarm');
  assert.ok(!s.act&&s.spent.includes(p));
  assert.equal(s.pos[0],g.id(7,6));
  assert.equal(s.life[0],6);
});

test('Un échec de désamorçage déclenche le piège et laisse le butin disponible',()=>{
  const g=game(0),{s}=g;
  g.here(1,12);s.tools=true;
  g.run('search','traps','advance','pass','search','inspect','disarm');
  assert.equal(s.pending.length,2);
  assert.equal(s.life[0],5);
  assert.equal(s.pos[0],g.id(1,12));
  g.run('advance','advance','search','loot');
  assert.equal(s.gold,25);
});

test('Le grimoire du sorcier ne recharge pas les sorts en cours',()=>{
  const g=game(),{s}=g;
  g.here(15,2);s.spent.push(g.id(15,1));
  g.prepareBook(s,['fire']);
  s.magic.used.push('courage','flame');s.magic.effects.push('courage');
  g.run('search','inspect','loot');
  assert.deepEqual([...s.magic.used],['courage']);
  assert.equal(s.gold,0);
});

test('Le coffre de quête remet la corde et son artefact au lieu du contenu libre',()=>{
  const g=game(),{s}=g;
  s.relics={count:0,used:[]};g.chapterSetup(s,0);s.life[4]=0;g.here(10,3);
  g.run('t'+g.id(9,3),'loot');
  assert.equal(s.gold,25);
  assert.equal(s.relics.count,1);
  assert.ok(s.carrying);
});

test('La campagne pioche pour un meuble ordinaire et réserve les caches aux salles prévues',()=>{
  const g=game(0),{s}=g;
  g.chapterSetup(s,0);
  g.here(2,2);
  g.run('search','inspect','loot');
  assert.equal(s.gold,15);
  assert.equal(s.deck.length,23);
  g.run('advance','pass');
  s.life[6]=0;g.here(7,6);
  g.run('search','loot','advance','search','inspect','loot');
  assert.equal(s.life[0],7);
  assert.equal(s.deck.length,23);
});

test('Le Nain désamorce sans trousse, sauf sur un bouclier noir, et doit toucher le meuble',()=>{
  for(const sample of [0,3]){
    const g=game(sample),{s}=g;
    s.hero=3;g.here(5,5);
    g.run('search','traps','advance','pass','search','inspect','disarm');
    assert.ok(s.act&&!s.spent.length);
    g.here(7,6);
    g.run('disarm');
    assert.ok(!s.act&&s.spent.includes(g.id(8,7)));
    assert.equal(s.life[0],sample===3?5:6);
  }
});
test('Une ancienne sauvegarde garde son piège désarmé et permet de quitter un meuble',()=>{
  const g=game(),{s}=g;
  const old=g.id(15,3),p=g.id(15,1);
  s.spent.push(old);s.known.push(old);
  g.here(15,1);
  g.restore({privateContent:{test:s}});
  assert.ok(s.spent.includes(p)&&s.known.includes(p));
  assert.equal(g.trapAt(p),null);
  assert.ok(g.paths(p).has(g.id(15,2)));
});
test('Les 24 cartes sont identifiables, résolues et sauvegardées exactement une fois',()=>{
  const deck=game().treasures;
  assert.equal(new Set(deck.map(c=>c.id)).size,24);
  assert.deepEqual(['gold','tonic','roamer','trap'].map(type=>deck.filter(c=>c.type===type).length),[8,6,6,4]);
  for(const [i,c] of deck.entries()){
    const g=game(i,1,1),{s}=g;
    g.run('search','loot');
    assert.equal(s.pending[0].draw,c.id);
    assert.equal(s.deck.includes(c.id),!!(c.roamer||c.trap));
    assert.equal(s.gold,c.gold||0);
    assert.deepEqual([...s.tonics],c.tonic?[c.tonic]:[]);
    assert.equal(s.life[0],c.trap?5:6);
    assert.equal(s.pending.length,c.roamer?2:1);
    assert.ok(g.validGame(s),c.name);
    const copy=JSON.parse(JSON.stringify(s));
    const resumed=game();
    resumed.restore({privateContent:{test:copy}});
    assert.equal(resumed.modal,'dice');
    resumed.run('advance');
    if(c.roamer)resumed.run('advance');
    assert.equal(copy.gold,s.gold);
    assert.equal(copy.life[0],s.life[0]);
    assert.deepEqual(copy.deck,[...s.deck]);
    assert.equal(copy.pending.length,0);
  }
});

test('Les quatorze récompenses quittent la pioche, les dix dangers peuvent revenir',()=>{
  const g=game(...Array(14).fill(0),6,6),{s}=g;
  for(let i=0;i<14;i++)g.drawTreasure();
  assert.equal(s.deck.length,10);
  assert.equal(s.gold,250);
  assert.equal(s.tonics.length,6);
  g.drawTreasure();g.drawTreasure();
  assert.equal(s.deck.length,10);
  assert.equal(s.life[0],4);
  assert.equal(s.pending.at(-1).draw,s.pending.at(-2).draw);
  assert.ok(g.validGame(s));
  assert.equal(g.makeDeck().length,24);
});

test('La migration conserve le nombre de cartes, le butin passé et la carte à lire',()=>{
  const g=game(),{s}=g;
  s.deck=g.legacyDeck();s.deck.splice(9,1);s.deck.splice(0,1);
  delete s.tonics;delete s.boons;
  s.gold=10;s.potions=1;
  s.pending.push({kind:'card',title:'Potion de soin',icon:'potion',detail:'Acquise'});
  g.restore({privateContent:{test:s}});
  assert.equal(g.modal,'dice');
  assert.equal(s.deck.length,22);
  assert.ok(s.deck.every(k=>g.makeDeck().includes(k)));
  assert.equal(s.tonics.length,0);
  g.run('advance');
  assert.equal(s.gold,10);
  assert.equal(s.potions,1);
  assert.ok(g.validGame(s));
  for(const data of [{deck:[]},{deck:[...s.deck,s.deck[0]]},{deck:s.deck.slice(0,-1)},
    {boons:['guard','guard']},{tonics:['unknown']},{pending:[{kind:'card',title:'',detail:'',icon:'gem',draw:'bad'}]}]){
    assert.equal(g.validGame({...s,...data}),false);
  }
});

test('Eau de marée peut sauver à 0 PV et ne se gaspille pas à pleine vie',()=>{
  const g=game(20,5),{s}=g;
  s.tonics.push('tide');s.life[0]=8;
  g.run('bag','tonic-tide','close');
  assert.equal(s.tonics.length,1);
  s.life[0]=1;
  g.run('search','loot','advance');
  assert.equal(g.modal,'revive');
  g.run('tonic-tide');
  assert.equal(s.pending[0].values[0],6);
  assert.equal(s.life[0],6);
  assert.equal(s.tonics.length,0);
  g.run('advance');
  assert.equal(s.round,2);
  assert.ok(s.act);
});

test('La force et la défense se dépensent sur les bons jets',()=>{
  const g=game(...Array(22).fill(1),0,1,1,1,1,1),{s}=g;
  s.tonics.push('guard','might','might');
  g.run('bag','tonic-guard','advance','bag','tonic-might','advance','bag','tonic-might','close');
  assert.equal(s.tonics.length,1);
  assert.equal(g.attackDice(),5);
  assert.equal(g.defenceDice(),4);
  g.resolveCombat(4,0);
  assert.equal(g.defenceDice(),4);
  g.resolveCombat(0,4,true);
  assert.equal(g.attackDice(),5);
  g.resolveCombat(0,4);
  assert.equal(s.pending.at(-1).attack.length,5);
  assert.equal(g.attackDice(),3);
  assert.equal(g.defenceDice(),4);
  const h=game(0,1,1,1,1,1);
  h.s.tonics.push('guard');
  h.run('bag','tonic-guard','advance');
  h.resolveCombat(4,0);
  assert.equal(h.s.pending[0].defence.length,4);
  assert.equal(h.defenceDice(),2);
});

test('Double lame donne exactement une seconde attaque, sans restituer une autre action',()=>{
  const g=game(...Array(6).fill(1)),{s}=g;
  s.tonics.push('fury');
  g.run('bag','tonic-fury','close');
  assert.equal(s.tonics.length,1);
  s.met=[4,5];s.pos[4]=g.id(11,9);s.pos[5]=g.id(13,9);
  g.run('bag','tonic-fury','advance','t'+s.pos[4],'roll','advance');
  assert.equal(s.act,false);
  assert.ok(g.canStrike()&&g.searchBlock('loot'));
  assert.ok(g.validGame(s));
  g.run('t'+s.pos[5],'roll');
  assert.equal(s.pending[0].defender,5);
  g.run('advance');
  assert.ok(!g.canStrike()&&!s.act);
  assert.equal(s.tonics.length,0);
});

test('Les fioles restantes suivent le héros, les bonus temporaires restent dans la quête',()=>{
  const g=game(),{s}=g;
  s.tonics.push('guard','tide');s.boons.push('might');
  const next=g.possessions(s);
  s.tonics.pop();
  assert.deepEqual([...next.tonics],['guard','tide']);
  assert.equal(next.boons,undefined);
});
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
  assert.equal(g.s.gold,15);
  assert.equal(g.s.deck.length,23);
  assert.ok(g.searchBlock('loot'));
  g.s.life[4]=g.s.life[5]=0;
  g.run('search','loot');
  assert.equal(g.modal,'win');
  assert.equal(g.s.crystal,true);
});

test('Une potion est consommable et un piège de pioche retourne dans le paquet',()=>{
  const g=game(9,2,20);
  g.run('search','loot','advance','bag','tonic-tide','advance');
  assert.equal(g.s.life[0],8);
  assert.equal(g.s.potions,0);
  g.here(7,2);
  g.run('pass','search','loot','advance');
  assert.equal(g.s.life[0],7);
  assert.equal(g.s.deck.length,23);
  assert.equal(g.s.round,3);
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
