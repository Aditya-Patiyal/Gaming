// Tic-tac-toe checks from the fault report's appendix, run against the real
// tictactoe/tictactoe.js in headless Chrome. Run: node --test tests/
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { findChrome, serve, launch, waitFor } from './helpers/browser.mjs';

const chrome = findChrome();
const skip = !chrome && 'Chrome not found';
let server, page;

before(async () => {
  if (!chrome) return;
  server = await serve();
  page = await launch(chrome);
  await page.goto(server.url + 'tictactoe/tictactoe.html');
});

after(async () => {
  await page?.close();
  server?.close();
});

test('the hard AI never loses: every X line against getBestMove()', { skip }, async () => {
  // From an empty board, try every X move; O answers with getBestMove(); recurse.
  const r = await page.eval(`(() => {
    const tally = { games: 0, x: 0, o: 0, draw: 0 };
    const end = () => {
      const w = getWinner(board);
      if (w || board.every(c => c !== null)) { tally.games++; w === 'X' ? tally.x++ : w === 'O' ? tally.o++ : tally.draw++; return true; }
      return false;
    };
    const xToMove = () => {
      for (let i = 0; i < 9; i++) {
        if (board[i] !== null) continue;
        board[i] = 'X';
        if (!end()) {
          const m = getBestMove();
          board[m] = 'O';
          if (!end()) xToMove();
          board[m] = null;
        }
        board[i] = null;
      }
    };
    board = Array(9).fill(null);
    xToMove();
    return tally;
  })()`);
  assert.deepEqual(r, { games: 569, x: 0, o: 386, draw: 183 });
});

async function startPvp() {
  await page.goto(server.url + 'tictactoe/tictactoe.html');
  await page.eval(`selectMode('pvp')`);
  await waitFor(page, 'gameActive', 3000);
}
const clickCells = async (cells) => {
  for (const i of cells) { await page.eval(`document.getElementById('cell-${i}').click()`); await page.sleep(60); }
};
const scoreText = () => page.eval(`['score-x', 'score-o', 'score-draw'].map(id => document.getElementById(id).textContent).join('-')`);

test('two players: X wins the top row and the score is 1-0-0', { skip }, async () => {
  await startPvp();
  await clickCells([0, 3, 1, 4, 2]); // X: 0,1,2  O: 3,4
  assert.equal(await page.eval('gameActive'), false);
  assert.equal(await scoreText(), '1-0-0');
});

test('two players: a nine-move draw is detected', { skip }, async () => {
  await startPvp();
  await clickCells([0, 1, 2, 4, 3, 5, 7, 6, 8]);
  assert.equal(await page.eval('gameActive'), false);
  assert.equal(await scoreText(), '0-0-1');
});

test('clicking a taken cell changes nothing', { skip }, async () => {
  await startPvp();
  await clickCells([0]);
  const before = await page.eval(`JSON.stringify({ board, currentPlayer })`);
  await clickCells([0]);
  assert.equal(await page.eval(`JSON.stringify({ board, currentPlayer })`), before);
});
