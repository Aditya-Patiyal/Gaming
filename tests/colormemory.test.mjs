// Color Memory scoring check from the fault report's appendix, run against the
// real colormem/colormemory.js in headless Chrome. Run: node --test tests/
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { findChrome, serve, launch, waitFor } from './helpers/browser.mjs';

const chrome = findChrome();
let server, page;

before(async () => {
  if (!chrome) return;
  server = await serve();
  page = await launch(chrome);
  await page.goto(server.url + 'colormem/colormemory.html');
});

after(async () => {
  await page?.close();
  server?.close();
});

test('three rounds score 1, 5, 14; a wrong pad ends the game and stores best 14', { skip: !chrome && 'Chrome not found' }, async () => {
  await page.eval(`setSpeed('fast'); startGame()`);
  const scores = [];
  for (let round = 1; round <= 3; round++) {
    await waitFor(page, `isPlayerTurn && sequence.length === ${round}`);
    const seq = await page.eval('sequence.slice()');
    for (const pad of seq) await page.eval(`document.getElementById('pad-${pad}').click()`);
    scores.push(await page.eval('score'));
  }
  assert.deepEqual(scores, [1, 5, 14]); // score += level for each correct pad

  await waitFor(page, 'isPlayerTurn && sequence.length === 4');
  const wrong = (await page.eval('sequence[0]') + 1) % 4;
  await page.eval(`document.getElementById('pad-${wrong}').click()`);
  await waitFor(page, `localStorage.getItem('colorMemoryBest') !== null`, 10000);
  assert.equal(await page.eval('isGameOver'), true);
  assert.equal(await page.eval('bestScore'), 14);
  assert.equal(await page.eval(`localStorage.getItem('colorMemoryBest')`), '14');
});
