import { announce } from './sound';
import { useEffect, useMemo, useState } from 'react';
import type { Square } from 'chess.js';
import BoardView from './BoardView';
import { Chess, applyToPieces, piecesFromChess, type PieceState } from './game';
import art from './art';

type Step = {
  title: string;
  text: string;
  fen?: string;
  stars?: Square[]; // 차례로 밟을 목표 칸
  mate?: boolean; // 한 수 체크메이트 연습
  brain?: number;
};

const STEPS: Step[] = [
  {
    title: '안녕하세요, 말랑이예요!',
    text: '체스는 상대 킹을 꼼짝 못 하게 만들면(체크메이트) 이기는 게임이에요. 말 여섯 가지가 어떻게 움직이는지부터 같이 해 봐요!',
    brain: 1,
  },
  {
    title: '폰 ♟',
    text: '폰은 앞으로 한 칸씩 가요. 처음 한 번은 두 칸도 갈 수 있어요. 잡을 때는 대각선 앞으로! 폰을 눌러 ⭐을 차례로 밟아 보세요.',
    fen: 'k7/8/8/5p2/8/8/4P3/7K w - - 0 1',
    stars: ['e4', 'f5'],
  },
  {
    title: '나이트 ♞',
    text: '나이트는 ㄱ자로 뛰어요. 두 칸 가고 옆으로 한 칸! 다른 말을 뛰어넘을 수 있는 유일한 말이에요.',
    fen: 'k7/8/8/8/3N4/8/8/7K w - - 0 1',
    stars: ['f5', 'e7', 'c8'],
  },
  {
    title: '비숍 ♝',
    text: '비숍은 대각선으로 원하는 만큼 가요. 그래서 처음 선 칸의 색에서 평생 못 벗어나요.',
    fen: 'k7/8/8/8/8/8/8/2B4K w - - 0 1',
    stars: ['f4', 'h6'],
  },
  {
    title: '룩 ♜',
    text: '룩은 가로세로로 원하는 만큼 가요. 판 끝까지 쭉쭉!',
    fen: '1k6/8/8/8/8/8/8/R6K w - - 0 1',
    stars: ['a6', 'f6'],
  },
  {
    title: '퀸 ♛',
    text: '퀸은 룩과 비숍을 합친 가장 강한 말이에요. 가로, 세로, 대각선 모두 갈 수 있어요.',
    fen: 'k7/8/8/8/8/8/8/3Q3K w - - 0 1',
    stars: ['d5', 'h5', 'e8'],
  },
  {
    title: '킹 ♚',
    text: '킹은 어느 방향이든 한 칸씩만 가요. 킹이 잡히기 직전인 상태를 "체크"라고 해요. 체크를 못 피하면 "체크메이트"로 져요.',
    fen: 'k7/8/8/8/8/8/8/4K3 w - - 0 1',
    stars: ['e2', 'f3'],
  },
  {
    title: '한 수 체크메이트!',
    text: '이제 실전이에요. 흰색 차례예요. 한 수 만에 검은 킹을 꼼짝 못 하게 만들어 보세요! 힌트: 룩이 판 끝까지 가요.',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    mate: true,
  },
  {
    title: '퍼즐은 이렇게 풀어요',
    text: '① 상대가 먼저 한 수 둬요. ② 내 차례가 되면 가장 좋은 수를 찾아요. ③ 정답이면 상대가 다시 두고, 끝까지 이어가면 클리어! 막히면 광고를 보고 힌트를 받을 수 있어요.',
    brain: 3,
  },
];

export default function Tutorial(p: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <main className="page art-page tutorial">
      <div className="tut-progress">
        {STEPS.map((_, k) => (
          <i key={k} className={k <= i ? 'on' : ''} />
        ))}
      </div>
      <section className="tut-card">
        <h2>{step.title}</h2>
        <p>{step.text}</p>
      </section>
      {step.fen ? (
        <Practice key={i} step={step} onClear={() => {}} />
      ) : (
        <img className="tut-brain" src={step.brain === 3 ? art.brain3 : art.brain1} alt="" />
      )}
      <div className="tut-nav">
        <button className="btn soft" disabled={i === 0} onClick={() => setI(i - 1)}>
          ‹ 이전
        </button>
        <button className="art-btn" onClick={() => (last ? p.onDone() : setI(i + 1))}>
          {last ? '시작하기!' : '다음 ›'}
        </button>
      </div>
    </main>
  );
}

function Practice({ step }: { step: Step; onClear: () => void }) {
  const [fen, setFen] = useState(step.fen!);
  const chess = useMemo(() => new Chess(fen, { skipValidation: true }), [fen]);
  const [pieces, setPieces] = useState<PieceState[]>(() => piecesFromChess(new Chess(step.fen!, { skipValidation: true })));
  const [dying, setDying] = useState<PieceState[]>([]);
  const [sel, setSel] = useState<Square | null>(null);
  const [starIdx, setStarIdx] = useState(0);
  const [last, setLast] = useState<{ from: Square; to: Square } | null>(null);
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(false);
  const stars = step.stars ?? [];

  useEffect(() => {
    // 첫 화면에서는 움직일 말을 바로 골라 둬요
    const mine = piecesFromChess(chess).find((x) => x.side === 'w' && (step.title.startsWith('킹') || x.kind !== 'k'));
    if (mine && !step.mate) setSel(mine.sq);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const targets = sel && !done ? chess.moves({ square: sel, verbose: true }).map((m) => ({ to: m.to, cap: !!m.captured })) : [];

  const onSquare = (sq: Square) => {
    if (done) return;
    const pc = chess.get(sq);
    if (pc && pc.color === 'w') {
      setSel(sq);
      return;
    }
    if (!sel) return;
    const legal = chess.moves({ square: sel, verbose: true }).find((m) => m.to === sq);
    if (!legal) return;
    if (!step.mate && sq !== stars[starIdx]) {
      setMsg('⭐이 있는 칸으로 옮겨 보세요');
      setShake(true);
      setTimeout(() => setShake(false), 300);
      return;
    }
    const c = new Chess(fen, { skipValidation: true });
    const m = c.move({ from: sel, to: sq, promotion: 'q' });
    if (step.mate) announce(c);
    if (step.mate && !c.isCheckmate()) {
      setMsg('앗, 아직 킹이 도망갈 수 있어요. 다시 해 봐요!');
      setShake(true);
      setTimeout(() => setShake(false), 300);
      setSel(null);
      return;
    }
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
    setMsg('');
    if (step.mate) {
      setDone(true);
      setSel(null);
      setMsg('체크메이트! 대단해요 🎉');
      return;
    }
    // 다음 별을 위해 다시 흰색 차례로 돌려놔요
    const parts = c.fen().split(' ');
    parts[1] = 'w';
    parts[3] = '-';
    setFen(parts.join(' '));
    const nextIdx = starIdx + 1;
    setStarIdx(nextIdx);
    setSel(sq);
    if (nextIdx >= stars.length) {
      setDone(true);
      setSel(null);
      setMsg('잘했어요! 다음으로 넘어가요 👉');
    }
  };

  return (
    <div className="tut-board">
      <BoardView
        pieces={pieces}
        dying={dying}
        side="w"
        selected={sel}
        targets={targets}
        last={last}
        stars={done ? [] : stars.slice(starIdx, starIdx + 1)}
        shake={shake}
        maxSize={340}
        onSquare={onSquare}
      />
      <div className="status-line">{msg || (step.mate ? '말을 눌러 움직여 보세요' : '반짝이는 점을 눌러 ⭐까지 가요')}</div>
    </div>
  );
}
