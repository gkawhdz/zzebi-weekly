import { Chess, type Square, type Move } from 'chess.js';
import data from './puzzles.json';
import type { PieceKind, Side } from './sprites';

export type Puzzle = { id: string; fen: string; moves: string; rating: number; themes?: string[] };
export const LEVELS: (Puzzle & { lv: number })[] = data.levels;
export const DAILY: Puzzle[] = data.daily;
export const MAX_LEVEL = LEVELS.length;

/** 판 위의 말 하나. id가 있어야 이동할 때 스르륵 미끄러지게 그릴 수 있어요. */
export type PieceState = { id: number; kind: PieceKind; side: Side; sq: Square };

export function piecesFromChess(c: Chess): PieceState[] {
  const out: PieceState[] = [];
  let id = 1;
  for (const row of c.board()) {
    for (const p of row) {
      if (p) out.push({ id: id++, kind: p.type as PieceKind, side: p.color as Side, sq: p.square });
    }
  }
  return out;
}

/** chess.js 이동 결과를 말 목록에 반영해요. 잡힌 말의 id를 돌려줘요. */
export function applyToPieces(list: PieceState[], m: Move): { next: PieceState[]; capturedId?: number } {
  let capturedId: number | undefined;
  let next = list.map((p) => ({ ...p }));
  // 잡기 (앙파상은 잡히는 칸이 달라요)
  if (m.flags.includes('e')) {
    const capSq = (m.to[0] + m.from[1]) as Square;
    const cap = next.find((p) => p.sq === capSq);
    if (cap) capturedId = cap.id;
  } else if (m.captured) {
    const cap = next.find((p) => p.sq === m.to);
    if (cap) capturedId = cap.id;
  }
  if (capturedId) next = next.filter((p) => p.id !== capturedId);
  const mover = next.find((p) => p.sq === m.from);
  if (mover) {
    mover.sq = m.to;
    if (m.promotion) mover.kind = m.promotion as PieceKind;
  }
  // 캐슬링: 룩도 같이 움직여요
  if (m.flags.includes('k') || m.flags.includes('q')) {
    const rank = m.from[1];
    const [rf, rt] = m.flags.includes('k') ? ['h', 'f'] : ['a', 'd'];
    const rook = next.find((p) => p.sq === `${rf}${rank}`);
    if (rook) rook.sq = `${rt}${rank}` as Square;
  }
  return { next, capturedId };
}

export function uciToMove(uci: string) {
  return { from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square, promotion: uci[4] };
}

/** 퍼즐 안내 문구 */
export function goalText(p: Puzzle, side: Side): string {
  const who = side === 'w' ? '흰색' : '검은색';
  const th = p.themes ?? [];
  const n = Math.floor(p.moves.split(' ').length / 2);
  if (th.includes('mateIn1')) return `${who} 차례 · 한 수에 체크메이트!`;
  if (th.includes('mateIn2')) return `${who} 차례 · 두 수 안에 체크메이트!`;
  if (th.includes('mateIn3')) return `${who} 차례 · 세 수 안에 체크메이트!`;
  return n <= 1 ? `${who} 차례 · 가장 좋은 수를 찾아요` : `${who} 차례 · 좋은 수를 ${n}번 이어서 찾아요`;
}

export const TITLES = [
  { upto: 50, name: '말랑 새싹', icon: '🌱', color: '#5cbf7a' },
  { upto: 120, name: '말랑 꼬마', icon: '🌿', color: '#3fa86b' },
  { upto: 200, name: '말랑 튼튼', icon: '🌳', color: '#2f8a5b' },
  { upto: 299, name: '말랑 반짝', icon: '✨', color: '#e0a526' },
  { upto: 99999, name: '말랑 마스터', icon: '👑', color: '#d9822b' },
];

/** 깬 레벨 수로 칭호를 정해요 */
export function titleFor(cleared: number) {
  return TITLES.find((t) => cleared < t.upto) ?? TITLES[TITLES.length - 1];
}

export const isBoss = (lv: number) => lv % 10 === 0;

export function todayKey(d = new Date()) {
  const k = new Date(d.getTime() + 9 * 3600 * 1000); // 한국 시간 기준
  return k.toISOString().slice(0, 10);
}

export function dailyPuzzle(key = todayKey()): Puzzle {
  const days = Math.floor(Date.parse(key) / 86400000);
  return DAILY[days % DAILY.length];
}

export { Chess };
