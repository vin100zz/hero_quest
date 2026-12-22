import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the exact functions shipped in the offline document, with a controlled
// byte source in this test process only. No test hooks in the game.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rules = html.slice(html.indexOf('const profiles='), html.indexOf('const pips='));
function engine(bytes) {
  const crypto = {
    getRandomValues(buf) {
      assert.ok(bytes.length, 'Tirage supplémentaire inattendu');
      buf[0] = bytes.shift();
      return buf;
    }
  };
  return runInNewContext(rules + '\n;({dice, sum, combat, symbols})', { crypto });
}

test('Chaque face revient 42 fois sur les 252 octets acceptés', () => {
  const bytes = [252, 253, 254, 255, ...Array.from({ length: 252 }, (_, i) => i)];
  const results = engine(bytes).dice(252);
  for (let i = 1; i <= 6; i++) assert.equal(results.filter(n => n === i).length, 42);
  assert.equal(bytes.length, 0);
});

test('Les 36 déplacements possibles donnent la distribution de deux dés rouges', () => {
  const bytes = [];
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) bytes.push(a, b);
  const { dice, sum } = engine(bytes);
  const counts = Array(11).fill(0);
  for (let i = 0; i < 36; i++) counts[sum(dice(2)) - 2]++;
  assert.deepEqual(counts, [1,2,3,4,5,6,5,4,3,2,1]);
});

test('Dé blanc, trois crânes, deux boucliers blancs et un noir', () => {
  assert.deepEqual([...engine([]).symbols].sort(), ['black','skull','skull','skull','white','white']);
});

test('Une attaque sans crâne ne lance aucun dé de défense', () => {
  const result = engine([1,3,4]).combat(0, 4);
  assert.equal(result.defence.length, 0);
  assert.equal(result.damage, 0);
});

test('Lyra bloque avec les boucliers blancs uniquement, sans gagner de vie', () => {
  const result = engine([0,2,1,3]).combat(4, 0);
  assert.equal(result.damage, 1);
  assert.equal(result.blocks, 1);
  assert.equal(engine([0,1,1,4]).combat(5, 0).damage, 0);
});

test('Seuls les boucliers noirs protègent les monstres', () => {
  const goblin = engine([0,1,4,1]).combat(0, 4);
  assert.equal(goblin.damage, 1);
  assert.equal(goblin.defence.length, 1);
  const skeleton = engine([0,2,5,3,3]).combat(0, 5);
  assert.equal(skeleton.damage, 1);
  assert.equal(skeleton.defence.length, 2);
});
