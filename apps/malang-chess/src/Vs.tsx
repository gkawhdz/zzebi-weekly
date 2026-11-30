import { useEffect, useMemo, useRef, useState } from 'react';
import type { Move, Square } from 'chess.js';
import BoardView from './BoardView';
import { Chess, applyToPieces, piecesFromChess, type PieceState } from './game';
import type { Difficulty } from './engine';
import { showReward } from './ads';
import { announce, sfx } from './sound';
import { haptic } from './haptic';
import type { Side } from './sprites';
import art from './art';

const DIFFS: { key: Difficulty; name: string; desc: string; icon: string }[] = [
  { key: 'easy', name: '말랑 로봇', desc: '쉬움 · 가끔 실수해요', icon: art.r_easy },
  { key: 'normal', name: '반짝 로봇', desc: '보통 · 두 수 앞을 봐요', icon: art.r_normal },
  { key: 'hard', name: '마스터 로봇', desc: '어려움 · 세 수 앞을 봐요', icon: art.r_hard },
];

let worker: Worker | null = null;
let reqId = 0;
function askEngine(fen: string, diff: Difficulty): Promise<string | null> {
  if (!worker) worker = new Worker(new URL('./engine.worker.ts', import.meta.url), { type: 'module' });
  const id = ++reqId;
  return new Promise((resolve) => {
    const w = worker!;
    const on = (e: MessageEvent<{ id: number; move: string | null }>) => {
      if (e.data.id !== id) return;
      w.removeEventListener('message', on);
      resolve(e.data.move);
    };
    w.addEventListener('message', on);
    w.postMessage({ id, fen, diff });
  });
}

export function VsSetup(p: { onStart: (d: Difficulty, side: Side) => void }) {
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [side, setSide] = useState<Side | 'r'>('w');
  return (
    <main className="page art-page vs-setup">
      <img className="tile-hero" src={art.t_vs} alt="" />
      <h2 className="title center">컴퓨터와 1:1 대결</h2>
      <section className="panel-box">
        <h3>상대 고르기</h3>
        <div className="choice-list">
          {DIFFS.map((d) => (
            <button key={d.key} className={`choice${diff === d.key ? ' on' : ''}`} onClick={() => setDiff(d.key)}>
              <img className="choice-ic" src={d.icon} alt="" />
              <span className="choice-tx">
                <b>{d.name}</b>
                <small>{d.desc}</small>
              </span>
            </button>
          ))}
        </div>
        <h3>내 말 색</h3>
        <div className="choice-row">
          {(
            [
              ['w', '흰색', art.k_white],
              ['b', '검은색', art.k_black],
              ['r', '랜덤', art.dice],
            ] as const
          ).map(([k, n, ic]) => (
            <button key={k} className={`choice${side === k ? ' on' : ''}`} onClick={() => setSide(k)}>
              <img className="side-ic" src={ic} alt="" />
              <b>{n}</b>
            </button>
          ))}
        </div>
      </section>
      <button
        className="art-btn big"
        onClick={() => p.onStart(diff, side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : side)}
      >
        대결 시작!
      </button>
    </main>
  );
}

export function VsGame(p: { diff: Difficulty; side: Side; onEnd: (win: boolean) => void; onAgain: () => void }) {
  const chess = useRef(new Chess());
  const [pieces, setPieces] = useState<PieceState[]>(() => piecesFromChess(chess.current));
  const [dying, setDying] = useState<PieceState[]>([]);
  const [sel, setSel] = useState<Square | null>(null);
  const [last, setLast] = useState<{ from: Square; to: Square } | null>(null);
  const [thinking, setThinking] = useState(false);
  const [result, setResult] = useState<null | 'win' | 'lose' | 'draw'>(null);
  const [tick, setTick] = useState(0);
  const [adBusy, setAdBusy] = useState(false);
  const ended = useRef(false);
  const name = DIFFS.find((d) => d.key === p.diff)!.name;

  const commit = (m: Move) => {
    setPieces((prev) => {
      const { next, capturedId } = applyToPieces(prev, m);
      if (capturedId) {
        const dead = prev.find((x) => x.id === capturedId);
        if (dead) {
          setTimeout(() => setDying((d) => [...d, dead]), 200);
          setTimeout(() => setDying((d) => d.filter((x) => x.id !== dead.id)), 1100);
        }
      }
      return next;
    });
    setLast({ from: m.from, to: m.to });
    setTick((t) => t + 1);
    const c = chess.current;
    // 내가 체크메이트 당하면 "루즈으으~"는 결과 화면에서 나와요
    if (!(c.isCheckmate() && c.turn() === p.side)) announce(c);
  };

  const checkEnd = () => {
    const c = chess.current;
    if (!c.isGameOver()) return false;
    let r: 'win' | 'lose' | 'draw' = 'draw';
    if (c.isCheckmate()) r = c.turn() === p.side ? 'lose' : 'win';
    setResult(r);
    if (r === 'lose' && !ended.current)
      setTimeout(() => {
        sfx('lose', 1);
        haptic('wiggle');
      }, 350);
    if (r === 'win' && !ended.current) haptic('confetti');
    if (!ended.current) {
      ended.current = true;
      p.onEnd(r === 'win');
    }
    return true;
  };

  const robotMove = async () => {
    const c = chess.current;
    if (c.isGameOver() || c.turn() === p.side) return;
    setThinking(true);
    const started = Date.now();
    const uci = await askEngine(c.fen(), p.diff);
    const wait = Math.max(0, 450 - (Date.now() - started));
    setTimeout(() => {
      setThinking(false);
      if (!uci || chess.current !== c) return;
      const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      commit(m);
      setTimeout(checkEnd, 300);
    }, wait);
  };

  useEffect(() => {
    if (p.side === 'b') robotMove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const targets = useMemo(() => {
    if (!sel) return [];
    return chess.current.moves({ square: sel, verbose: true }).map((m) => ({ to: m.to, cap: !!m.captured }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, tick]);

  const onSquare = (sq: Square) => {
    const c = chess.current;
    if (thinking || result || c.turn() !== p.side) return;
    const pc = c.get(sq);
    if (pc && pc.color === p.side) {
      setSel(sel === sq ? null : sq);
      return;
    }
    if (!sel) return;
    const legal = c.moves({ square: sel, verbose: true }).find((m) => m.to === sq);
    if (!legal) {
      setSel(null);
      return;
    }
    const m = c.move({ from: sel, to: sq, promotion: legal.promotion ? 'q' : undefined });
    setSel(null);
    commit(m);
    setTimeout(() => {
      if (!checkEnd()) robotMove();
    }, 320);
  };

  const undo = async () => {
    const c = chess.current;
    if (thinking || adBusy || c.history().length < 2 || result) return;
    setAdBusy(true);
    const r = await showReward();
    setAdBusy(false);
    if (r === 'closed') return;
    c.undo();
    if (c.turn() !== p.side) c.undo();
    setPieces(piecesFromChess(c));
    setDying([]);
    setLast(null);
    setSel(null);
    setTick((t) => t + 1);
  };

  const c = chess.current;
  let checkSq: Square | null = null;
  if (c.inCheck()) {
    for (const row of c.board()) for (const x of row) if (x && x.type === 'k' && x.color === c.turn()) checkSq = x.square;
  }

  return (
    <main className="page art-page play vs">
      <header className="vs-head">
        <div className="vs-player robot">
          <img src={art.t_vs} alt="" />
          <span>{name}</span>
          {thinking && <em className="think">생각 중…</em>}
        </div>
      </header>
      <BoardView pieces={pieces} dying={dying} side={p.side} selected={sel} targets={targets} last={last} checkSq={checkSq} onSquare={onSquare} />
      <div className="status-line">
        {result ? '' : c.inCheck() && c.turn() === p.side ? '체크! 킹을 지켜요' : c.turn() === p.side ? '내 차례예요' : `${name} 차례`}
      </div>
      <div className="play-actions">
        <button className="btn soft" onClick={p.onAgain}>
          ↺ 새 게임
        </button>
        <button className="btn hint" onClick={undo} disabled={thinking || adBusy || c.history().length < 2 || !!result}>
          {adBusy ? '광고 불러오는 중…' : '▶ 광고 보고 무르기'}
        </button>
      </div>
      {result && (
        <div className={result === 'lose' ? 'overlay lose-overlay' : 'overlay'}>
          {result === 'lose' ? (
            <div className="lose-wrap">
              <img className="lose-img" src={art.lose} alt="LOSE" />
              <p className="lose-say">루즈으으으~ ㅠㅠ</p>
              <p className="lose-sub">{name}한테 졌어요… 흐엉. 다시 붙어 볼래요?</p>
              <button className="art-btn big" onClick={p.onAgain}>
                한 판 더
              </button>
              <button className="btn soft" onClick={() => history.back()}>
                그만하기
              </button>
            </div>
          ) : (
            <div className="clear-card">
              <img className="evolve" src={result === 'win' ? art.brain4 : art.brain1} alt="" />
              <h2>{result === 'win' ? '이겼어요! 🎉' : '무승부예요'}</h2>
              <p className="small">{result === 'win' ? `${name}를 이겼어요. 머리가 말랑말랑!` : '한 판 더 하면 분명 더 잘할 거예요'}</p>
              <button className="art-btn big" onClick={p.onAgain}>
                한 판 더
              </button>
              <button className="btn soft" onClick={() => history.back()}>
                그만하기
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
