// 잡힌 말이 쾅! 하고 조각나며 부서지는 연출
import { useEffect, useRef, type CSSProperties } from 'react';
import { sfx } from './sound';
import { haptic } from './haptic';
import { spriteURL, type Side, type PieceKind } from './sprites';

// 3x3 격자를 살짝 비튼 유리 조각 모양 (퍼센트 좌표)
export const P = [
  [0, 0], [38, 0], [66, 0], [100, 0],
  [0, 34], [42, 30], [70, 40], [100, 32],
  [0, 68], [30, 64], [62, 72], [100, 66],
  [0, 100], [36, 100], [68, 100], [100, 100],
];
export const SHARDS: number[][] = [];
for (let r = 0; r < 3; r++)
  for (let c = 0; c < 3; c++) {
    const a = r * 4 + c;
    // 네모 하나를 삼각형 두 개로 쪼개요
    if ((r + c) % 2) {
      SHARDS.push([a, a + 1, a + 5]);
      SHARDS.push([a, a + 5, a + 4]);
    } else {
      SHARDS.push([a, a + 1, a + 4]);
      SHARDS.push([a + 1, a + 5, a + 4]);
    }
  }

const CHIP = {
  w: ['#fff8e6', '#f1dfb8', '#d9a93a', '#ffffff'],
  b: ['#3a3346', '#241f2c', '#8b5fbf', '#b9b4c4'],
};

export default function Shatter({ kind, side, x, y, s }: { kind: PieceKind; side: Side; x: number; y: number; s: number }) {
  const url = spriteURL(kind, side);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // 빡! 뽀르르르 — 큰 말일수록 묵직하게, 작은 말일수록 가볍게
    const rate = { p: 1.12, n: 1.02, b: 1.02, r: 0.92, q: 0.9, k: 0.85 }[kind] * (0.97 + Math.random() * 0.06);
    sfx('crash', 0.95, rate);
    haptic('basicMedium');
    // 부딪히는 순간 체스판이 쿵 흔들려요
    const b = ref.current?.parentElement;
    b?.animate?.(
      [
        { transform: 'translate(0,0)' },
        { transform: 'translate(-4px,3px)' },
        { transform: 'translate(4px,-2px)' },
        { transform: 'translate(-2px,1px)' },
        { transform: 'translate(0,0)' },
      ],
      { duration: 240, easing: 'ease-out' },
    );
  }, [kind]);
  return (
    <div ref={ref} className="shatter" style={{ left: x * s, top: y * s, width: s, height: s }}>
      <i className="sh-flash" />
      <i className="sh-ring" />
      {SHARDS.map((t, i) => {
        const pts = t.map((k) => P[k]);
        const cx = pts.reduce((a, p) => a + p[0], 0) / 3 - 50;
        const cy = pts.reduce((a, p) => a + p[1], 0) / 3 - 55;
        const len = Math.hypot(cx, cy) || 1;
        const power = 0.9 + ((i * 37) % 10) / 12;
        const st = {
          backgroundImage: `url(${url})`,
          clipPath: `polygon(${pts.map((p) => `${p[0]}% ${p[1]}%`).join(',')})`,
          '--dx': `${(cx / len) * s * 0.75 * power}px`,
          '--dy': `${(cy / len) * s * 0.55 * power - s * 0.35}px`,
          '--fall': `${s * (0.9 + (i % 3) * 0.25)}px`,
          '--rot': `${(i % 2 ? 1 : -1) * (90 + ((i * 53) % 160))}deg`,
          animationDelay: `${(i % 4) * 12}ms`,
        } as CSSProperties;
        return <i key={i} className="sh-shard" style={st} />;
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const ang = (i / 10) * Math.PI * 2 + 0.3;
        const st = {
          background: CHIP[side][i % 4],
          '--dx': `${Math.cos(ang) * s * (0.6 + (i % 3) * 0.2)}px`,
          '--dy': `${Math.sin(ang) * s * 0.5 - s * 0.3}px`,
          '--fall': `${s * 0.8}px`,
          width: Math.max(3, Math.round(s * (i % 2 ? 0.07 : 0.1))),
          height: Math.max(3, Math.round(s * (i % 2 ? 0.07 : 0.1))),
        } as CSSProperties;
        return <i key={`c${i}`} className="sh-chip" style={st} />;
      })}
    </div>
  );
}
