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
import { type Side } from './sprites';
import { brainURL, type Mood } from './brain';
import { STAGE_TALK, TIPS } from './tips';
import { attachBottomBanner, bannerSupported, preloadReward, showReward } from './ads';
import './App.css';

type View = { name: 'home' } | { name: 'levels' } | { name: 'play'; lv: number } | { name: 'daily' };

export default function App() {
  const [save, setSave] = useState<Save>(EMPTY);
  const [view, setViewState] = useState<View>({ name: 'home' });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadSave().then((s) => {
      setSave(s);
      setLoaded(true);
    });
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
      const today = todayKey();
      const base = fn(prev);
      const next = {
        ...base,
        playsDate: today,
        playsToday: (prev.playsDate === today ? prev.playsToday : 0) + 1,
        totalClears: prev.totalClears + 1,
      };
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
      loaded={loaded}
      onContinue={() => go({ name: 'play', lv: Math.min(save.cleared + 1, MAX_LEVEL) })}
      onLevels={() => go({ name: 'levels' })}
      onDaily={() => go({ name: 'daily' })}
    />
  );
}

function Home(p: { save: Save; loaded: boolean; onContinue: () => void; onLevels: () => void; onDaily: () => void }) {
  const t = titleFor(p.save.cleared);
  const stage = TITLES.indexOf(t);
  const prevUpto = stage === 0 ? 0 : TITLES[stage - 1].upto;
  const span = Math.min(t.upto, MAX_LEVEL) - prevUpto;
  const pct = Math.max(4, Math.min(100, ((p.save.cleared - prevUpto) / span) * 100));
  const today = todayKey();
  const doneToday = p.save.lastDaily === today;
  const plays = p.save.playsDate === today ? p.save.playsToday : 0;
  const nextLv = Math.min(p.save.cleared + 1, MAX_LEVEL);
  const mood: Mood = plays >= 3 ? 'happy' : plays === 0 && p.save.totalClears > 0 ? 'sleepy' : 'normal';

  const [bubble, setBubble] = useState<{ text: string; src?: string } | null>(null);
  const [squish, setSquish] = useState(0);
  const tipIdx = useRef(Math.floor(Math.random() * TIPS.length));

  const greet = () => {
    if (mood === 'sleepy') return '하암… 오늘은 아직 한 판도 안 했어요. 깨워 주세요! 😪';
    if (mood === 'happy') return '오늘 3판 완료! 머리가 말랑말랑해요 ✨';
    if (p.save.totalClears === 0) return '안녕하세요! 저는 말랑이예요. 퍼즐을 풀면 제가 무럭무럭 자라요 🌱';
    return `오늘 ${plays}판 했어요. ${3 - plays}판만 더 하면 오늘 말랑도 100%!`;
  };

  useEffect(() => {
    if (!p.loaded) return;
    const t1 = setTimeout(() => setBubble({ text: greet() }), 400);
    return () => clearTimeout(t1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.loaded]);

  const poke = () => {
    setSquish((n) => n + 1);
    tipIdx.current = (tipIdx.current + 1) % TIPS.length;
    setBubble(TIPS[tipIdx.current]);
  };
  const talkStage = () => setBubble({ text: STAGE_TALK[stage], src: `레벨 ${p.save.cleared} 클리어 · 지금까지 ${p.save.totalClears}판` });

  return (
    <main className="page home">
      <header className="home-top">
        <h1>말랑말랑 두뇌 체스</h1>
        <button className="badge" style={{ background: t.color }} onClick={talkStage}>
          {t.icon} {t.name}
        </button>
      </header>

      <section className={`pet stage${stage} ${mood}`}>
        {bubble && (
          <div className="bubble" key={bubble.text} onClick={() => setBubble(null)}>
            <p>{bubble.text}</p>
            {bubble.src && <small>{bubble.src}</small>}
          </div>
        )}
        <button className="brain-btn" onClick={poke} aria-label="말랑이 톡 건드리기">
          <img key={squish} className={squish ? 'brain squish' : 'brain'} src={brainURL(stage, mood)} alt="말랑이" />
        </button>
        <div className="shadow" />
        <p className="pet-hint">말랑이를 톡 눌러 보세요</p>
      </section>

      <section className="card stats">
        <div className="stat-row">
          <span>오늘의 말랑도</span>
          <span className="dots">
            {[0, 1, 2].map((i) => (
              <i key={i} className={i < plays ? 'on' : ''} />
            ))}
            <b>{Math.min(plays, 3)}/3판</b>
          </span>
        </div>
        <div className="stat-row">
          <span>
            성장 <b>레벨 {p.save.cleared}</b>
            <em> / {MAX_LEVEL}</em>
          </span>
          {t.upto < 99999 && (
            <span className="next">
              {Math.min(t.upto, MAX_LEVEL)}에서 {TITLES[stage + 1]?.icon} 진화
            </span>
          )}
        </div>
        <div className="bar">
          <i style={{ width: `${pct}%`, background: t.color }} />
        </div>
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

      <BottomBanner />
    </main>
  );
}

/** 화면 하단 배너 광고. 광고가 없으면 자리를 비워요. */
function BottomBanner() {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    return attachBottomBanner(ref.current, () => setFailed(true));
  }, []);
  if (failed || !bannerSupported()) return null;
  return (
    <div className="banner-slot">
      <div className="banner-inner" ref={ref} />
    </div>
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
      <BottomBanner />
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
  const startStage = useRef(TITLES.indexOf(titleFor(p.save.cleared)));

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

  const [adBusy, setAdBusy] = useState(false);
  useEffect(() => {
    preloadReward();
  }, []);

  const askHint = async () => {
    if (hint >= 2 || adBusy) return;
    setAdBusy(true);
    const r = await showReward();
    setAdBusy(false);
    if (r === 'closed') {
      setMsg('광고를 끝까지 보면 힌트를 드려요');
      return;
    }
    // 끝까지 봤거나, 광고를 불러올 수 없을 때는 힌트를 그냥 줘요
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
        <button className="btn hint" onClick={askHint} disabled={hint >= 2 || status === 'solved' || adBusy}>
          {adBusy ? '광고 불러오는 중…' : hint === 0 ? '▶ 광고 보고 힌트 보기' : '▶ 광고 보고 힌트 하나 더'}
          {wrong >= 2 && hint === 0 && <span className="dot" />}
        </button>
      </div>
      <p className="small center">{hint === 0 ? '살짝 힌트 볼래요? 👀 짧은 광고를 보면 움직일 말을 알려줘요' : hint === 1 ? '반짝이는 말을 움직여 보세요' : '반짝이는 칸으로 옮겨 보세요'}</p>

      {clear && (
        <div className="overlay">
          <div className="clear-card">
            {TITLES.indexOf(titleFor(p.save.cleared)) > startStage.current ? (
              <>
                <img className="evolve" src={brainURL(TITLES.indexOf(titleFor(p.save.cleared)), 'happy', 3)} alt="" />
                <h2>말랑이가 진화했어요!</h2>
                <p className="small">
                  {titleFor(p.save.cleared).icon} {titleFor(p.save.cleared).name} 단계가 됐어요 · {p.clearText}
                </p>
              </>
            ) : (
              <>
                <div className="burst">🎉</div>
                <h2>{p.clearText}</h2>
                <p className="small">말랑이가 쑥 자랐어요 · 오늘 {Math.min(p.save.playsToday, 3)}/3판</p>
              </>
            )}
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
