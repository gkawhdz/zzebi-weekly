import { useEffect, useMemo, useRef, useState } from 'react';
import type { Square, Move } from 'chess.js';
import { Chess, applyToPieces, piecesFromChess, uciToMove, type PieceState, type Puzzle } from './game';
import Shatter from './Shatter';
import { announce, moveSoundCheck } from './sound';
import { haptic } from './haptic';
import { spriteURL, type Side } from './sprites';

type Status = 'intro' | 'opp' | 'you' | 'wrong' | 'solved';

const FILES = 'abcdefgh';

function sqToXY(sq: Square, side: Side) {
  const f = FILES.indexOf(sq[0]);
  const r = Number(sq[1]) - 1;
  return side === 'w' ? { x: f, y: 7 - r } : { x: 7 - f, y: r };
}
function xyToSq(x: number, y: number, side: Side): Square {
  return (side === 'w' ? `${FILES[x]}${8 - y}` : `${FILES[7 - x]}${y + 1}`) as Square;
}

type Props = {
  puzzle: Puzzle;
  hint: number; // 0 없음, 1 출발 칸, 2 출발·도착 칸
  onStatus: (s: Status) => void;
  onSolved: () => void;
  onWrong: () => void;
  onSide: (s: Side) => void;
  onHit?: () => void;
  resetKey: number;
};

export default function Board({ puzzle, hint, onStatus, onSolved, onWrong, onSide, onHit, resetKey }: Props) {
  const moves = useMemo(() => puzzle.moves.split(' '), [puzzle]);
  const chessRef = useRef<Chess>(new Chess(puzzle.fen));
  const [pieces, setPieces] = useState<PieceState[]>([]);
  const posRef = useRef<Map<number, string> | null>(null);
  useEffect(() => {
    posRef.current = moveSoundCheck(posRef.current, pieces);
  }, [pieces]);
  const [dying, setDying] = useState<PieceState[]>([]);
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<Status>('intro');
  const [sel, setSel] = useState<Square | null>(null);
  const [last, setLast] = useState<{ from: Square; to: Square } | null>(null);
  const [shake, setShake] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(340);
  const timers = useRef<number[]>([]);

  // 플레이어는 첫 수(상대 수) 다음에 두는 쪽이에요
  const startTurn = new Chess(puzzle.fen).turn();
  const side: Side = startTurn === 'w' ? 'b' : 'w';

  useEffect(() => onSide(side), [side, onSide]);
  useEffect(() => onStatus(status), [status, onStatus]);

  useEffect(() => {
    const fit = () => {
      const w = wrapRef.current?.clientWidth ?? 340;
      setSize(Math.min(w, 440));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timers.current.push(t);
  };

  // 퍼즐 시작: 판을 놓고, 잠시 뒤 상대가 첫 수를 둬요
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const c = new Chess(puzzle.fen);
    chessRef.current = c;
    setPieces(piecesFromChess(c));
    setDying([]);
    setIdx(0);
    setSel(null);
    setLast(null);
    setStatus('intro');
    later(() => playOpp(0), 700);
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle, resetKey]);

  function commit(m: Move) {
    setPieces((prev) => {
      const { next, capturedId } = applyToPieces(prev, m);
      if (capturedId) {
        const dead = prev.find((p) => p.id === capturedId);
        if (dead) {
          later(() => setDying((d) => [...d, dead]), 200);
          later(() => setDying((d) => d.filter((x) => x.id !== dead.id)), 1100);
        }
      }
      return next;
    });
    setLast({ from: m.from, to: m.to });
  }

  function playOpp(i: number) {
    const c = chessRef.current;
    if (i >= moves.length) return;
    setStatus('opp');
    const m = c.move(uciToMove(moves[i]));
    commit(m);
    announce(c);
    later(() => {
      setIdx(i + 1);
      setStatus('you');
    }, 320);
  }

  function tryMove(from: Square, to: Square) {
    const c = chessRef.current;
    const expected = moves[idx];
    const exp = uciToMove(expected);
    const piece = c.get(from);
    const isPromo = piece?.type === 'p' && (to[1] === '8' || to[1] === '1');
    const promotion = isPromo ? (exp.from === from && exp.to === to && exp.promotion ? exp.promotion : 'q') : undefined;
    let m: Move;
    try {
      m = c.move({ from, to, promotion });
    } catch {
      return;
    }
    const uci = `${from}${to}${promotion ?? ''}`;
    const ok = uci === expected || (exp.from === from && exp.to === to && !exp.promotion) || c.isCheckmate();
    setSel(null);
    if (ok) {
      commit(m);
      announce(c);
      onHit?.();
      const nextIdx = idx + 1;
      if (nextIdx >= moves.length || c.isCheckmate()) {
        setStatus('solved');
        later(onSolved, 650);
      } else {
        setStatus('opp');
        later(() => playOpp(nextIdx), 520);
      }
    } else {
      // 틀린 수: 움직였다가 되돌아와요
      const before = pieces;
      commit(m);
      c.undo();
      setStatus('wrong');
      later(() => {
        haptic('error');
        setShake(true);
        onWrong();
      }, 260);
      later(() => {
        setShake(false);
        setPieces(before);
        setDying([]);
        setLast(null);
        setStatus('you');
      }, 700);
    }
  }

  function onTap(e: React.PointerEvent) {
    if (status !== 'you') return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return;
    const sq = xyToSq(x, y, side);
    const c = chessRef.current;
    const p = c.get(sq);
    if (p && p.color === side) {
      setSel(sel === sq ? null : sq);
      return;
    }
    if (sel) {
      const legal = c.moves({ square: sel, verbose: true }).some((m) => m.to === sq);
      if (legal) tryMove(sel, sq);
      else setSel(null);
    }
  }

  const s = size / 8;
  const targets = useMemo(() => {
    if (!sel || status !== 'you') return [] as { to: Square; cap: boolean }[];
    return chessRef.current
      .moves({ square: sel, verbose: true })
      .map((m) => ({ to: m.to, cap: !!m.captured }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, status, pieces]);

  const hintMove = status === 'you' && hint > 0 ? uciToMove(moves[idx] ?? '') : null;

  const squares = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const sq = xyToSq(x, y, side);
      const dark = (x + y) % 2 === 1;
      const cls = ['sq', dark ? 'dark' : 'light'];
      if (last && (last.from === sq || last.to === sq)) cls.push('last');
      if (sel === sq) cls.push('sel');
      if (hintMove && (hintMove.from === sq || (hint > 1 && hintMove.to === sq))) cls.push('hint');
      squares.push(
        <div key={sq} className={cls.join(' ')} style={{ left: x * s, top: y * s, width: s, height: s }}>
          {x === 0 && <span className="coord r">{sq[1]}</span>}
          {y === 7 && <span className="coord f">{sq[0]}</span>}
        </div>,
      );
    }
  }

  return (
    <div className="board-wrap" ref={wrapRef}>
      <div
        className={`board${shake ? ' shake' : ''}`}
        style={{ width: size, height: size }}
        onPointerDown={onTap}
        role="grid"
        aria-label="체스판"
      >
        {squares}
        {sel && (() => {
          const { x, y } = sqToXY(sel, side);
          return <div className="sel-ring" style={{ left: x * s, top: y * s, width: s, height: s }}><i /></div>;
        })()}
        {targets.map((t) => {
          const { x, y } = sqToXY(t.to, side);
          return (
            <div
              key={`t${t.to}`}
              className={t.cap ? 'target cap' : 'target'}
              style={{ left: x * s, top: y * s, width: s, height: s }}
            />
          );
        })}
        {dying.map((p) => {
          const { x, y } = sqToXY(p.sq, side);
          return <Shatter key={`d${p.id}`} kind={p.kind} side={p.side} x={x} y={y} s={s} />;
        })}
        {pieces.map((p) => {
          const { x, y } = sqToXY(p.sq, side);
          return (
            <img
              key={p.id}
              className={`piece${sel === p.sq ? ' lifted' : ''}`}
              src={spriteURL(p.kind, p.side)}
              alt=""
              draggable={false}
              style={{ width: s, height: s, transform: `translate(${x * s}px, ${y * s}px)` }}
            />
          );
        })}
      </div>
    </div>
  );
}
