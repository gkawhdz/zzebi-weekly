// 컴퓨터 대전용 간단한 체스 엔진 (알파베타 탐색 + 말 위치 점수)
import { Chess, type Move } from 'chess.js';

const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// 말 위치 점수 (백 기준, a8부터 h1 순서)
const PST: Record<string, number[]> = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
};

/** 백 입장에서 판 점수 */
function evaluate(c: Chess): number {
  let s = 0;
  const b = c.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = b[r][f];
      if (!p) continue;
      const idx = p.color === 'w' ? r * 8 + f : (7 - r) * 8 + f;
      const v = VAL[p.type] + PST[p.type][idx];
      s += p.color === 'w' ? v : -v;
    }
  }
  return s;
}

function order(moves: Move[]) {
  return moves.sort((a, b) => {
    const sa = (a.captured ? VAL[a.captured] * 10 - VAL[a.piece] : 0) + (a.promotion ? 800 : 0) + (a.san.includes('+') ? 50 : 0);
    const sb = (b.captured ? VAL[b.captured] * 10 - VAL[b.piece] : 0) + (b.promotion ? 800 : 0) + (b.san.includes('+') ? 50 : 0);
    return sb - sa;
  });
}

const MATE = 100000;
let nodes = 0;

function search(c: Chess, depth: number, alpha: number, beta: number, ply: number): number {
  nodes++;
  if (c.isCheckmate()) return -MATE + ply;
  if (c.isDraw() || c.isStalemate()) return 0;
  if (depth <= 0) return quiesce(c, alpha, beta, 4);
  const moves = order(c.moves({ verbose: true }));
  for (const m of moves) {
    c.move(m);
    const v = -search(c, depth - 1, -beta, -alpha, ply + 1);
    c.undo();
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function quiesce(c: Chess, alpha: number, beta: number, depth: number): number {
  const stand = (c.turn() === 'w' ? 1 : -1) * evaluate(c);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (depth <= 0) return alpha;
  const caps = order(c.moves({ verbose: true }).filter((m) => m.captured));
  for (const m of caps) {
    c.move(m);
    const v = -quiesce(c, -beta, -alpha, depth - 1);
    c.undo();
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

export type Difficulty = 'easy' | 'normal' | 'hard';

/** 컴퓨터가 둘 수를 골라요 (UCI 문자열) */
export function bestMove(fen: string, diff: Difficulty): string | null {
  const c = new Chess(fen);
  const moves = order(c.moves({ verbose: true }));
  if (!moves.length) return null;
  const depth = diff === 'easy' ? 1 : diff === 'normal' ? 2 : 3;
  nodes = 0;
  const scored: { m: Move; v: number }[] = [];
  let alpha = -MATE * 2;
  for (const m of moves) {
    c.move(m);
    const v = -search(c, depth - 1, -MATE * 2, -alpha + (diff === 'easy' ? 400 : 0), 1);
    c.undo();
    scored.push({ m, v });
    if (diff !== 'easy' && v > alpha) alpha = v;
  }
  scored.sort((a, b) => b.v - a.v);
  let pick = scored[0];
  if (diff === 'easy') {
    // 쉬움: 상위 수 가운데 가끔 실수해요
    const pool = scored.filter((s) => s.v > scored[0].v - 250).slice(0, 5);
    if (Math.random() < 0.35 && scored.length > 2) pick = scored[Math.min(scored.length - 1, 1 + Math.floor(Math.random() * 3))];
    else pick = pool[Math.floor(Math.random() * pool.length)];
  } else if (diff === 'normal') {
    const pool = scored.filter((s) => s.v > scored[0].v - 30);
    pick = pool[Math.floor(Math.random() * pool.length)];
  }
  const m = pick.m;
  return `${m.from}${m.to}${m.promotion ?? ''}`;
}
