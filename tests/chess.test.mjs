// Chess rules checks from the fault report's appendix, run against the real
// chess/chess.js in headless Chrome. Run: node --test tests/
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
  await page.goto(server.url + 'chess/chess.html');
  await page.eval('startGame()');
});

after(async () => {
  await page?.close();
  server?.close();
});

/** Legal moves for the side to move in a FEN, as unique "r,c-r,c" pairs plus the raw list. */
const movesFor = (fen) =>
  page.eval(`(() => {
    const b = parseFEN(${JSON.stringify(fen)});
    const moves = allLegalMovesForColor(b, turn);
    return {
      unique: new Set(moves.map(m => m.from.row + ',' + m.from.col + '-' + m.to.row + ',' + m.to.col)).size,
      moves: moves.map(m => ({ from: m.from, to: { row: m.to.row, col: m.to.col, enPassant: !!m.to.enPassant, castle: m.to.castle || null } })),
      inCheck: isInCheck(b, turn),
    };
  })()`);

const COUNTS = [
  ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 20, 'start position'],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 48, 'Kiwipete'],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 14, 'position 3'],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 6, 'position 4'],
  ['r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1', 6, 'position 4 mirrored'],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 41, 'position 5'],
  ['r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', 46, 'position 6'],
];

for (const [fen, expected, name] of COUNTS) {
  test(`${name}: ${expected} legal moves`, { skip }, async () => {
    assert.equal((await movesFor(fen)).unique, expected);
  });
}

test('en passant is offered (e5 takes f6)', { skip }, async () => {
  const { moves } = await movesFor('rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3');
  // e5 = row 3, col 4; f6 = row 2, col 5
  assert.ok(moves.some((m) => m.from.row === 3 && m.from.col === 4 && m.to.row === 2 && m.to.col === 5 && m.to.enPassant));
});

test('en passant that would expose the king is not offered', { skip }, async () => {
  const { moves } = await movesFor('8/8/8/KPp4r/8/8/8/7k w - c6 0 1');
  assert.ok(!moves.some((m) => m.to.enPassant));
});

test('no castling through an attacked square; the other side is allowed', { skip }, async () => {
  const { moves } = await movesFor('r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1');
  const castles = moves.filter((m) => m.to.castle).map((m) => m.to.castle);
  assert.deepEqual(castles, ['Q']);
});

test("fool's mate: no legal moves and in check", { skip }, async () => {
  const r = await movesFor('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');
  assert.equal(r.moves.length, 0);
  assert.equal(r.inCheck, true);
});

test('stalemate: no legal moves and not in check', { skip }, async () => {
  const r = await movesFor('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(r.moves.length, 0);
  assert.equal(r.inCheck, false);
});

test('insufficient material: K+B vs K yes, K+R vs K no', { skip }, async () => {
  assert.equal(await page.eval(`(board = parseFEN('k7/8/8/8/8/8/8/KB6 w - - 0 1'), isInsufficientMaterial())`), true);
  assert.equal(await page.eval(`(board = parseFEN('k7/8/8/8/8/8/8/KR6 w - - 0 1'), isInsufficientMaterial())`), false);
});

test("through the board: illegal e2-e5 is refused, fool's mate ends the game", { skip }, async () => {
  await page.eval('resetGame()');
  await page.sleep(300);
  const click = async (sq) => {
    const [file, rank] = sq;
    const row = 8 - Number(rank), col = file.charCodeAt(0) - 97;
    await page.eval(`document.getElementById('sq-${row}-${col}').click()`);
    await page.sleep(250);
  };
  const pieceAt = (sq) => page.eval(`JSON.stringify(board[${8 - Number(sq[1])}][${sq.charCodeAt(0) - 97}])`);

  await click('e2'); await click('e5');
  assert.equal(await pieceAt('e5'), 'null', 'e2-e5 must be refused');
  assert.equal(await pieceAt('e2'), JSON.stringify({ type: 'p', color: 'w' }));
  await page.eval('deselectSquare()');

  for (const [from, to] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) {
    await click(from); await click(to);
    await waitFor(page, `!pendingPromotion`, 2000);
  }
  await waitFor(page, 'gameOver', 3000);
  assert.match(await page.eval(`document.getElementById('status-text').textContent`), /Checkmate\s*[—-]\s*Player 2 wins!/);
});
