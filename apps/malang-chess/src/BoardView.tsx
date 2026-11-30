import { useEffect, useRef, useState } from 'react';
import type { Square } from 'chess.js';
import type { PieceState } from './game';
import Shatter from './Shatter';
import { moveSoundCheck } from './sound';
import { spriteURL, type Side } from './sprites';

const FILES = 'abcdefgh';

export function sqToXY(sq: Square, side: Side) {
  const f = FILES.indexOf(sq[0]);
  const r = Number(sq[1]) - 1;
  return side === 'w' ? { x: f, y: 7 - r } : { x: 7 - f, y: r };
}
export function xyToSq(x: number, y: number, side: Side): Square {
  return (side === 'w' ? `${FILES[x]}${8 - y}` : `${FILES[7 - x]}${y + 1}`) as Square;
}

type Props = {
  pieces: PieceState[];
  dying?: PieceState[];
  side: Side; // 아래쪽에 놓일 색
  selected: Square | null;
  targets: { to: Square; cap: boolean }[];
  last?: { from: Square; to: Square } | null;
  marks?: Square[]; // 반짝이는 칸 (힌트, 튜토리얼)
  stars?: Square[]; // 튜토리얼 목표 칸
  checkSq?: Square | null;
  shake?: boolean;
  maxSize?: number;
  onSquare: (sq: Square) => void;
};

/** 체스판 그림만 담당해요. 규칙은 부모가 정해요. */
export default function BoardView(p: Props) {
  const posRef = useRef<Map<number, string> | null>(null);
  useEffect(() => {
    posRef.current = moveSoundCheck(posRef.current, p.pieces);
  }, [p.pieces]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(320);
  useEffect(() => {
    const fit = () => setSize(Math.min(wrapRef.current?.clientWidth ?? 320, p.maxSize ?? 440));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [p.maxSize]);

  const s = size / 8;
  const onDown = (e: React.PointerEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return;
    p.onSquare(xyToSq(x, y, p.side));
  };

  const squares = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const sq = xyToSq(x, y, p.side);
      const cls = ['sq', (x + y) % 2 ? 'dark' : 'light'];
      if (p.last && (p.last.from === sq || p.last.to === sq)) cls.push('last');
      if (p.selected === sq) cls.push('sel');
      if (p.marks?.includes(sq)) cls.push('hint');
      if (p.checkSq === sq) cls.push('check');
      squares.push(
        <div key={sq} className={cls.join(' ')} style={{ left: x * s, top: y * s, width: s, height: s }}>
          {x === 0 && <span className="coord r">{sq[1]}</span>}
          {y === 7 && <span className="coord f">{sq[0]}</span>}
          {p.stars?.includes(sq) && <span className="star">⭐</span>}
        </div>,
      );
    }
  }
  const at = (sq: Square) => sqToXY(sq, p.side);

  return (
    <div className="board-wrap" ref={wrapRef}>
      <div className={`board${p.shake ? ' shake' : ''}`} style={{ width: size, height: size }} onPointerDown={onDown}>
        {squares}
        {p.selected && (() => {
          const { x, y } = at(p.selected);
          return <div className="sel-ring" style={{ left: x * s, top: y * s, width: s, height: s }}><i /></div>;
        })()}
        {p.targets.map((t) => {
          const { x, y } = at(t.to);
          return <div key={`t${t.to}`} className={t.cap ? 'target cap' : 'target'} style={{ left: x * s, top: y * s, width: s, height: s }} />;
        })}
        {(p.dying ?? []).map((pc) => {
          const { x, y } = at(pc.sq);
          return (
            <Shatter key={`d${pc.id}`} kind={pc.kind} side={pc.side} x={x} y={y} s={s} />
          );
        })}
        {p.pieces.map((pc) => {
          const { x, y } = at(pc.sq);
          return (
            <img
              key={pc.id}
              className={`piece${p.selected === pc.sq ? ' lifted' : ''}`}
              src={spriteURL(pc.kind, pc.side)}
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
