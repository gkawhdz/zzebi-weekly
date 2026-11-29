import { useCallback, useEffect, useRef, useState } from 'react';
import Board from './Board';
import {
  LEVELS,
  MAX_LEVEL,
  TITLES,
  dailyPuzzle,
  goalText,
  isBoss,
  titleFor,
  todayKey,
  type Puzzle,
} from './game';
import { EMPTY, loadSave, writeSave, type Save } from './store';
import { spriteURL, type Side } from './sprites';
import './App.css';

type View = { name: 'home' } | { name: 'levels' } | { name: 'play'; lv: number } | { name: 'daily' };

export default function App() {
  const [save, setSave] = useState<Save>(EMPTY);
  const [view, setViewState] = useState<View>({ name: 'home' });

  useEffect(() => {
    loadSave().then(setSave);
    history.replaceState({ v: { name: 'home' } }, '');
    const onPop = (e: PopStateEvent) => {
      const v = (e.state?.v as View) ?? { name: 'home' };
      setViewState(v);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const go = useCallback((v: View, replace = false) => {
    if (replace) history.replaceState({ v }, '');
    else history.pushState({ v }, '');
    setViewState(v);
    window.scrollTo(0, 0);
  }, []);

  const update = useCallback((fn: (s: Save) => Save) => {
    setSave((prev) => {
      const next = fn(prev);
      writeSave(next);
      return next;
    });
  }, []);

  if (view.name === 'levels') return <Levels save={save} onPick={(lv) => go({ name: 'play', lv })} />;
  if (view.name === 'play')
    return (
      <Play
        key={`lv${view.lv}`}
        title={`레벨 ${view.lv}`}
        boss={isBoss(view.lv)}
        puzzle={LEVELS[view.lv - 1]}
        onClear={() => update((s) => ({ ...s, cleared: Math.max(s.cleared, view.lv) }))}
        clearText={`레벨 ${view.lv} 클리어!`}
        next={view.lv < MAX_LEVEL ? () => go({ name: 'play', lv: view.lv + 1 }, true) : undefined}
        save={save}
      />
    );
  if (view.name === 'daily') {
    const key = todayKey();
    return (
      <Play
        key="daily"
        title="오늘의 퍼즐"
        boss={false}
        puzzle={dailyPuzzle(key)}
        onClear={() =>
          update((s) => {
            if (s.lastDaily === key) return s;
            const y = todayKey(new Date(Date.now() - 86400000));
            return { ...s, lastDaily: key, streak: s.lastDaily === y ? s.streak + 1 : 1 };
          })
        }
        clearText="오늘의 퍼즐 성공!"
        save={save}
      />
    );
  }
  return (
    <Home
      save={save}
      onContinue={() => go({ name: 'play', lv: Math.min(save.cleared + 1, MAX_LEVEL) })}
      onLevels={() => go({ name: 'levels' })}
      onDaily={() => go({ name: 'daily' })}
    />
  );
}

function Home(p: { save: Save; onContinue: () => void; onLevels: () => void; onDaily: () => void }) {
  const t = titleFor(p.save.cleared);
  const tIdx = TITLES.indexOf(t);
  const prevUpto = tIdx === 0 ? 0 : TITLES[tIdx - 1].upto;
  const span = Math.min(t.upto, MAX_LEVEL) - prevUpto;
  const pct = Math.max(4, Math.min(100, ((p.save.cleared - prevUpto) / span) * 100));
  const doneToday = p.save.lastDaily === todayKey();
  const nextLv = Math.min(p.save.cleared + 1, MAX_LEVEL);
  return (
    <main className="page home">
      <div className="hero">
        <div className="hero-pieces">
          {(['n', 'q', 'k', 'b'] as const).map((k, i) => (
            <img key={k} src={spriteURL(k, i % 2 ? 'b' : 'w', 5)} alt="" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <h1>
          말랑말랑
          <br />
          두뇌 체스
        </h1>
        <p className="sub">하루 한 문제, 머리가 말랑해지는 체스 퍼즐</p>
      </div>

      <section className="card me">
        <div className="badge" style={{ background: t.color }}>
          {t.icon} {t.name}
        </div>
        <div className="lvline">
          <b>레벨 {p.save.cleared}</b> 클리어
          <span>
            {' '}
            / {MAX_LEVEL}
          </span>
        </div>
        <div className="bar">
          <i style={{ width: `${pct}%`, background: t.color }} />
        </div>
        {t.upto < 99999 && (
          <p className="small">
            레벨 {Math.min(t.upto, MAX_LEVEL)}까지 깨면 {TITLES[tIdx + 1]?.icon} {TITLES[tIdx + 1]?.name}
          </p>
        )}
      </section>

      <button className="btn primary big" onClick={p.onContinue}>
        {p.save.cleared === 0 ? '레벨 1부터 시작하기' : `레벨 ${nextLv} 이어서 풀기`}
      </button>

      <div className="row2">
        <button className="btn soft" onClick={p.onDaily}>
          <span className="emoji">📅</span>
          오늘의 퍼즐
          <small>{doneToday ? `완료 · 연속 ${p.save.streak}일` : p.save.streak ? `연속 ${p.save.streak}일째` : '매일 새 문제'}</small>
        </button>
        <button className="btn soft" onClick={p.onLevels}>
          <span className="emoji">🗺️</span>
          레벨 고르기
          <small>1 ~ {MAX_LEVEL}</small>
        </button>
      </div>

      {/* 하단 배너 광고 자리 (광고 키를 받으면 연결해요) */}
      <div className="ad-slot" aria-hidden />
    </main>
  );
}

function Levels(p: { save: Save; onPick: (lv: number) => void }) {
  const curRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    curRef.current?.scrollIntoView({ block: 'center' });
  }, []);
  const cur = p.save.cleared + 1;
  let start = 1;
  return (
    <main className="page levels">
      <h2 className="title">레벨 고르기</h2>
      {TITLES.map((t) => {
        const from = start;
        const to = Math.min(t.upto, MAX_LEVEL);
        start = to + 1;
        if (from > MAX_LEVEL) return null;
        const list = [];
        for (let lv = from; lv <= to; lv++) list.push(lv);
        return (
          <section key={t.name} className="lv-section">
            <h3 style={{ color: t.color }}>
              {t.icon} {t.name} <small>레벨 {from}~{to}</small>
            </h3>
            <div className="lv-grid">
              {list.map((lv) => {
                const done = lv <= p.save.cleared;
                const open = lv <= cur;
                return (
                  <button
                    key={lv}
                    ref={lv === cur ? curRef : undefined}
                    className={`lv${done ? ' done' : ''}${lv === cur ? ' cur' : ''}${isBoss(lv) ? ' boss' : ''}`}
                    disabled={!open}
                    onClick={() => p.onPick(lv)}
                    aria-label={`레벨 ${lv}${done ? ' 클리어' : open ? '' : ' 잠김'}`}
                  >
                    {open ? lv : '🔒'}
                    {isBoss(lv) && open && <i className="crown">👑</i>}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}

function Play(p: {
  title: string;
  boss: boolean;
  puzzle: Puzzle;
  onClear: () => void;
  clearText: string;
  next?: () => void;
  save: Save;
}) {
  const [side, setSide] = useState<Side>('w');
  const [status, setStatus] = useState('intro');
  const [hint, setHint] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [clear, setClear] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [msg, setMsg] = useState('');

  const onSolved = useCallback(() => {
    p.onClear();
    setClear(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onWrong = useCallback(() => {
    setWrong((w) => w + 1);
    setMsg(['앗, 그 수는 아니에요', '다시 한 번 생각해 봐요', '조금만 더! 🤔'][Math.floor(Math.random() * 3)]);
  }, []);

  useEffect(() => {
    if (status === 'you') setMsg('');
    if (status === 'opp' && !msg) setMsg('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const askHint = () => {
    // TODO: 리워드 광고 키를 받으면 '광고 보고 힌트'로 연결해요
    setHint((h) => Math.min(2, h + 1));
  };

  return (
    <main className={`page play${p.boss ? ' boss' : ''}`}>
      <header className="play-head">
        <div className="play-title">
          {p.boss && <span className="boss-tag">👑 보스</span>}
          {p.title}
        </div>
        <div className={`turn ${side}`}>
          <i />
          {goalText(p.puzzle, side)}
        </div>
      </header>

      <Board
        puzzle={p.puzzle}
        hint={hint}
        resetKey={resetKey}
        onStatus={setStatus}
        onSolved={onSolved}
        onWrong={onWrong}
        onSide={setSide}
      />

      <div className="status-line" aria-live="polite">
        {status === 'intro' || status === 'opp'
          ? '상대가 두는 중…'
          : status === 'wrong'
            ? msg
            : status === 'solved'
              ? '정답! 🎉'
              : msg || '움직일 말을 눌러 보세요'}
      </div>

      <div className="play-actions">
        <button className="btn soft" onClick={() => {
          setHint(0);
          setResetKey((k) => k + 1);
        }}>
          ↺ 처음부터
        </button>
        <button className="btn hint" onClick={askHint} disabled={hint >= 2 || status === 'solved'}>
          👀 살짝 힌트 볼래요?
          {wrong >= 2 && hint === 0 && <span className="dot" />}
        </button>
      </div>
      <p className="small center">{hint === 0 ? '힌트는 광고를 보고 열 수 있어요 (지금은 연결 전이라 무료)' : hint === 1 ? '반짝이는 말을 움직여 보세요' : '반짝이는 칸으로 옮겨 보세요'}</p>

      {clear && (
        <div className="overlay">
          <div className="clear-card">
            <div className="burst">🎉</div>
            <h2>{p.clearText}</h2>
            <p className="small">{titleFor(p.save.cleared).icon} {titleFor(p.save.cleared).name} · 머리가 한층 말랑해졌어요</p>
            {p.next ? (
              <button className="btn primary big" onClick={p.next}>
                다음 레벨 도전
              </button>
            ) : null}
            <button className="btn soft" onClick={() => history.back()}>
              {p.next ? '잠깐 쉬기' : '돌아가기'}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
