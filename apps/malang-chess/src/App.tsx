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
import { type Mood } from './brain';
import art, { BRAINS, TIER_IMG } from './art';
import { tierFor } from './power';
import Tutorial from './Tutorial';
import { VsGame, VsSetup } from './Vs';
import type { Difficulty } from './engine';
import { STAGE_TALK, TIPS } from './tips';
import { FocusIntro, MedalGet } from './Focus';
import { codeFor, parseChallenge, readIncomingChallenge, saveCard, sendChallenge, type Challenge } from './share';
import { makeBragCard } from './card';
import Power from './Power';
import { initSound, setBgmOn, setBgmScene, sfx } from './sound';
import { haptic, setHapticOn } from './haptic';
import { attachBottomBanner, bannerSupported, preloadReward, showReward } from './ads';
import { SafeArea, getOperationalEnvironment } from '@apps-in-toss/web-framework';

/** 토스 앱 안인지. 토스 안에서는 토스 상단바에 뒤로가기가 있어서 우리 버튼을 숨겨요. */
const IN_TOSS = (() => {
  try {
    return !!getOperationalEnvironment();
  } catch {
    return false;
  }
})();

// 토스 게임 화면에는 토스 뒤로가기가 없어서 앱 뒤로가기를 항상 보여줘요.
// 오른쪽 위 ··· ✕ 버튼과 상태바를 피해 화면을 그만큼 내려요.
if (IN_TOSS) {
  let sat = 0;
  try {
    sat = SafeArea.get()?.top ?? 0;
  } catch {
    sat = 0;
  }
  const top = Math.max(sat, 24) + 52;
  document.documentElement.style.setProperty('--top', `${top}px`);
  document.documentElement.style.setProperty('--top-pad', `${top}px`);
}

function BackButton() {
  return (
    <button className="back-btn" aria-label="뒤로" onClick={() => history.back()}>
      ‹
    </button>
  );
}
import './App.css';

type View =
  | { name: 'home' }
  | { name: 'puzzle' }
  | { name: 'levels' }
  | { name: 'play'; lv: number }
  | { name: 'daily' }
  | { name: 'vsSetup' }
  | { name: 'vs'; diff: Difficulty; side: Side; n: number }
  | { name: 'tutorial' }
  | { name: 'challenge'; code: string }
  | { name: 'power'; rival?: number };

export default function App() {
  const [save, setSave] = useState<Save>(EMPTY);
  const [view, setViewState] = useState<View>({ name: 'home' });
  const [loaded, setLoaded] = useState(false);
  const [invite, setInvite] = useState<Challenge | null>(() => readIncomingChallenge());

  useEffect(() => {
    initSound(true);
    loadSave().then((s) => {
      setSave(s);
      setLoaded(true);
      setBgmOn(s.bgm ?? true);
      setHapticOn(s.haptic ?? true);
    });
    // 메뉴·버튼을 누를 때 '뽁' 소리 (체스판 칸은 말 소리가 따로 나요)
    const onTap = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (!t || t.closest('.board')) return;
      // 모든 메뉴·버튼·타일·말풍선·등급 리본을 누르면 '뽁' 소리 + 톡 진동
      if (t.closest('button, a, .art-tile, [role="button"], .bubble, .ribbon, .lv, .mm-item, .share-btn, .power-entry')) {
        sfx('pop', 0.7);
        haptic('tap');
      }
    };
    document.addEventListener('click', onTap, true);
    history.replaceState({ v: { name: 'home' } }, '');
    const onPop = (e: PopStateEvent) => {
      const v = (e.state?.v as View) ?? { name: 'home' };
      setViewState(v);
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onTap, true);
    };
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
      const playsToday = (prev.playsDate === today ? prev.playsToday : 0) + 1;
      const next = {
        ...base,
        playsDate: today,
        playsToday,
        totalClears: prev.totalClears + 1,
        // 오늘의 말랑도 3하트를 채우면 보너스 힌트 1개
        hints: (base.hints ?? 0) + (playsToday === 3 ? 1 : 0),
      };
      writeSave(next);
      return next;
    });
  }, []);

  // 놀이 판 수는 세지 않고 저장만 바꿔요 (힌트 사용 등)
  const patch = useCallback((fn: (s: Save) => Save) => {
    setSave((prev) => {
      const next = fn(prev);
      writeSave(next);
      return next;
    });
  }, []);
  const spendHint = useCallback(() => patch((s) => ({ ...s, hints: Math.max(0, (s.hints ?? 0) - 1) })), [patch]);

  // 메뉴 화면에서만 배경음을 틀어요
  useEffect(() => {
    setBgmScene(['home', 'puzzle', 'levels', 'vsSetup'].includes(view.name));
  }, [view.name]);
  const [musicMenu, setMusicMenu] = useState(false);
  useEffect(() => setMusicMenu(false), [view.name]);
  const setBgm = (on: boolean) => {
    setBgmOn(on);
    patch((s) => ({ ...s, bgm: on }));
    setTimeout(() => setMusicMenu(false), 180);
  };
  const [vibMenu, setVibMenu] = useState(false);
  useEffect(() => setVibMenu(false), [view.name]);
  const setVib = (on: boolean) => {
    setHapticOn(on);
    patch((s) => ({ ...s, haptic: on }));
    if (on) haptic('basicMedium');
    setTimeout(() => setVibMenu(false), 180);
  };

  const screen = renderView();
  const showHud = ['home', 'puzzle', 'levels', 'play', 'daily', 'challenge'].includes(view.name);
  return (
    <>
      {view.name !== 'home' && <BackButton />}
      {invite && loaded && (
        <div className="overlay invite-overlay">
          <div className="clear-card invite-card">
            <img className="inv-devil" src={invite.power ? art.i_power : art.medal} alt="" />
            <h2>{invite.power ? '전투력 대결 신청!' : '도전장이 도착했어요!'}</h2>
            {invite.power ? (
              <p className="small">
                친구의 체스 전투력은 <b>{invite.power.toLocaleString()}</b>!
                <br />
                10문제로 재 보고 이겨 봐요 🔥
              </p>
            ) : (
              <p className="small">
                친구가 <b>{invite.label}</b> 퍼즐을 보냈어요.
                <br />
                너도 풀 수 있어? 😏
              </p>
            )}
            <button
              className="art-btn big"
              onClick={() => {
                const code = invite.code;
                const rival = invite.power;
                setInvite(null);
                if (rival) go({ name: 'power', rival });
                else go({ name: 'challenge', code });
              }}
            >
              도전 받기!
            </button>
            <button className="btn soft" onClick={() => setInvite(null)}>
              나중에 할게요
            </button>
          </div>
        </div>
      )}
      {showHud && <HintHud n={save.hints ?? 0} compact={view.name !== 'home'} />}
      {view.name === 'home' && (
        <>
          <button className="mute-btn" onClick={() => setMusicMenu((o) => !o)} aria-label="배경음 설정" aria-expanded={musicMenu}>
            <img src={(save.bgm ?? true) ? art.mus_on : art.mus_off} alt="" />
          </button>
          {musicMenu && (
            <>
              <div className="music-dim" onClick={() => setMusicMenu(false)} />
              <div className="music-menu" role="menu" aria-label="배경음">
                <button role="menuitemradio" aria-checked={save.bgm ?? true} aria-label="배경음 켜기" className={(save.bgm ?? true) ? 'mm-item on' : 'mm-item'} onClick={() => setBgm(true)}>
                  <img src={art.mus_on} alt="" />
                </button>
                <button role="menuitemradio" aria-checked={!(save.bgm ?? true)} aria-label="배경음 끄기" className={!(save.bgm ?? true) ? 'mm-item on' : 'mm-item'} onClick={() => setBgm(false)}>
                  <img src={art.mus_off} alt="" />
                </button>
              </div>
            </>
          )}
          <button className="mute-btn vib-btn" onClick={() => setVibMenu((o) => !o)} aria-label="진동 설정" aria-expanded={vibMenu}>
            <img src={(save.haptic ?? true) ? art.vib_on : art.vib_off} alt="" />
          </button>
          {vibMenu && (
            <>
              <div className="music-dim" onClick={() => setVibMenu(false)} />
              <div className="music-menu vib-menu" role="menu" aria-label="진동">
                <button role="menuitemradio" aria-checked={save.haptic ?? true} aria-label="진동 켜기" className={(save.haptic ?? true) ? 'mm-item on' : 'mm-item'} onClick={() => setVib(true)}>
                  <img src={art.vib_on} alt="" />
                </button>
                <button role="menuitemradio" aria-checked={!(save.haptic ?? true)} aria-label="진동 끄기" className={!(save.haptic ?? true) ? 'mm-item on' : 'mm-item'} onClick={() => setVib(false)}>
                  <img src={art.vib_off} alt="" />
                </button>
              </div>
            </>
          )}
        </>
      )}
      {screen}
    </>
  );

  function renderView() {
  if (view.name === 'puzzle')
    return (
      <PuzzleMenu
        save={save}
        onContinue={() => go({ name: 'play', lv: Math.min(save.cleared + 1, MAX_LEVEL) })}
        onLevels={() => go({ name: 'levels' })}
        onDaily={() => go({ name: 'daily' })}
      />
    );
  if (view.name === 'vsSetup') return <VsSetup onStart={(diff, side) => go({ name: 'vs', diff, side, n: Date.now() })} />;
  if (view.name === 'vs')
    return (
      <VsGame
        key={view.n}
        diff={view.diff}
        side={view.side}
        onEnd={(win) => update((s) => ({ ...s, vsWins: (s.vsWins ?? 0) + (win ? 1 : 0) }))}
        onAgain={() => go({ ...view, n: Date.now() }, true)}
      />
    );
  if (view.name === 'tutorial')
    return (
      <Tutorial
        onDone={() => {
          setSave((s) => {
            const n = { ...s, tutorialDone: true };
            writeSave(n);
            return n;
          });
          history.back();
        }}
      />
    );
  if (view.name === 'challenge') {
    const ch = parseChallenge(view.code);
    if (ch && ch.puzzle)
      return (
        <Play
          key={`c${view.code}`}
          title={`도전장 · ${ch.label}`}
          boss={!!ch.lv && isBoss(ch.lv)}
          lv={ch.lv}
          puzzle={ch.puzzle}
          // 도전장 퍼즐은 내 레벨 진행에는 영향을 주지 않아요 (말랑도·판 수만 올라요)
          onClear={() => update((s) => s)}
          clearText="도전 성공! 💪"
          save={save}
          onUseHint={spendHint}
          challenge
        />
      );
  }
  if (view.name === 'power')
    return (
      <Power
        save={save}
        rival={view.rival}
        onResult={(power) =>
          update((s) => ({ ...s, powerLast: power, powerBest: Math.max(s.powerBest ?? 0, power), powerDate: todayKey() }))
        }
      />
    );
  if (view.name === 'levels') return <Levels save={save} onPick={(lv) => go({ name: 'play', lv })} />;
  if (view.name === 'play')
    return (
      <Play
        key={`lv${view.lv}`}
        title={`레벨 ${view.lv}`}
        boss={isBoss(view.lv)}
        lv={view.lv}
        puzzle={LEVELS[view.lv - 1]}
        onClear={() => update((s) => ({ ...s, cleared: Math.max(s.cleared, view.lv) }))}
        clearText={`레벨 ${view.lv} 클리어!`}
        next={view.lv < MAX_LEVEL ? () => go({ name: 'play', lv: view.lv + 1 }, true) : undefined}
        save={save}
        onUseHint={spendHint}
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
        onUseHint={spendHint}
      />
    );
  }
  return (
    <Home
      save={save}
      loaded={loaded}
      onPuzzle={() => go({ name: 'puzzle' })}
      onVs={() => go({ name: 'vsSetup' })}
      onTutorial={() => go({ name: 'tutorial' })}
      onPower={() => go({ name: 'power' })}
    />
  );
  }
}

function Home(p: { save: Save; loaded: boolean; onPuzzle: () => void; onVs: () => void; onTutorial: () => void; onPower: () => void }) {
  const t = titleFor(p.save.cleared);
  const stage = TITLES.indexOf(t);
  const prevUpto = stage === 0 ? 0 : TITLES[stage - 1].upto;
  const span = Math.min(t.upto, MAX_LEVEL) - prevUpto;
  const pct = Math.max(4, Math.min(100, ((p.save.cleared - prevUpto) / span) * 100));
  const today = todayKey();
  const plays = p.save.playsDate === today ? p.save.playsToday : 0;
  const mood: Mood = plays >= 3 ? 'happy' : plays === 0 && p.save.totalClears > 0 ? 'sleepy' : 'normal';

  const [bubble, setBubble] = useState<{ text: string; src?: string } | null>(null);
  const [squish, setSquish] = useState(0);
  const tipIdx = useRef(Math.floor(Math.random() * TIPS.length));

  // 처음 열면 말랑이가 뇌 건강 이야기를 해 줘요 (처음 온 사람은 튜토리얼 안내)
  const greet = (): { text: string; src?: string } => {
    if (!p.save.tutorialDone && p.save.totalClears === 0) return { text: '안녕하세요! 저는 말랑이예요. 체스가 처음이면 튜토리얼부터 해 봐요 📖' };
    return TIPS[tipIdx.current];
  };

  useEffect(() => {
    if (!p.loaded) return;
    const t1 = setTimeout(() => setBubble(greet()), 400);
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
    <main className="page art-page home" style={{ backgroundImage: `url(${art.bg})` }}>
      <header className="home-top">
        <img className="logo" src={art.logo} alt="말랑말랑 두뇌 체스" />
      </header>

      <section className={`pet ${mood}`}>
        {bubble && (
          <div className="bubble" key={bubble.text} onClick={() => setBubble(null)}>
            <p>{bubble.text}</p>
            {bubble.src && <small>{bubble.src}</small>}
          </div>
        )}
        <button className="brain-btn" onClick={poke} aria-label="말랑이 톡 건드리기">
          <img key={squish} className={squish ? 'brain squish' : 'brain'} src={BRAINS[stage]} alt="말랑이" />
          {mood === 'sleepy' && <span className="zzz">Zz</span>}
        </button>
        <div className="shadow" />
      </section>

      <section className="status-panel" style={{ backgroundImage: `url(${art.panel})` }}>
        <button className={`ribbon r${stage}`} onClick={talkStage}>
          {t.icon} {t.name}
        </button>
        <div className="sp-row">
          <span>오늘의 말랑도</span>
          <span className="hearts">
            {[0, 1, 2].map((i) => (
              <img key={i} src={i < plays ? art.heart_on : art.heart_off} alt="" className={i < plays ? 'on' : ''} />
            ))}
          </span>
        </div>
        <div className="pgauge">
          <i style={{ width: `${pct}%` }} />
        </div>
        <div className="sp-sub">
          레벨 {p.save.cleared} · {t.upto < 99999 ? `${Math.min(t.upto, MAX_LEVEL)}에서 ${TITLES[stage + 1]?.icon} 진화` : '최고 단계!'}
        </div>
      </section>

      <nav className="menu3">
        <ArtTile img={art.t_puzzle} label="퍼즐" sub={`레벨 ${Math.min(p.save.cleared + 1, MAX_LEVEL)}`} onClick={p.onPuzzle} />
        <ArtTile img={art.t_vs} label="컴퓨터 대전" sub="1:1 대결" onClick={p.onVs} />
        <ArtTile img={art.t_tutorial} label="튜토리얼" sub={p.save.tutorialDone ? '다시 보기' : '처음이라면!'} onClick={p.onTutorial} dot={!p.save.tutorialDone} />
      </nav>

      <button className="power-entry" onClick={p.onPower}>
        <img className="pe-ic" src={art.i_power} alt="" />
        <span className="pe-tx">
          <b>내 체스 전투력 측정</b>
          <small>{p.save.powerBest ? `최고 ${p.save.powerBest.toLocaleString()} · ${tierFor(p.save.powerBest).name}` : '10문제로 실력 재고 자랑하기!'}</small>
        </span>
        {p.save.powerBest ? <img className="pe-tier" src={TIER_IMG[tierFor(p.save.powerBest).key]} alt="" /> : <span className="pe-go">GO!</span>}
      </button>

      <BottomBanner />
    </main>
  );
}

function HintHud({ n, compact }: { n: number; compact?: boolean }) {
  const [pop, setPop] = useState(false);
  const prev = useRef(n);
  useEffect(() => {
    if (n > prev.current) {
      setPop(true);
      const t = setTimeout(() => setPop(false), 900);
      prev.current = n;
      return () => clearTimeout(t);
    }
    prev.current = n;
  }, [n]);
  return (
    <div className={`hint-hud${pop ? ' pop' : ''}${compact ? ' compact' : ''}`} style={{ backgroundImage: `url(${art.hud})` }} aria-label={`보너스 힌트 ${n}개`}>
      <img src={art.bulb} alt="" />
      <b>{n}</b>
    </div>
  );
}

function ArtTile(p: { img: string; label: string; sub?: string; onClick: () => void; dot?: boolean }) {
  return (
    <button className="art-tile" onClick={p.onClick}>
      <img src={p.img} alt="" />
      <span className="lbl">
        <b>{p.label}</b>
        {p.sub && <small>{p.sub}</small>}
      </span>
      {p.dot && <i className="new-dot" />}
    </button>
  );
}

function PuzzleMenu(p: { save: Save; onContinue: () => void; onLevels: () => void; onDaily: () => void }) {
  const today = todayKey();
  const doneToday = p.save.lastDaily === today;
  const nextLv = Math.min(p.save.cleared + 1, MAX_LEVEL);
  const t = titleFor(p.save.cleared);
  return (
    <main className="page art-page puzzle-menu" style={{ backgroundImage: `url(${art.bg})` }}>
      <h2 className="title center">체스 퍼즐</h2>
      <img className="pm-brain" src={BRAINS[TITLES.indexOf(t)]} alt="" />
      <button className="art-btn big" onClick={p.onContinue}>
        {p.save.cleared === 0 ? '레벨 1부터 시작!' : `레벨 ${nextLv} 이어서 풀기`}
      </button>
      <nav className="menu2">
        <ArtTile img={art.t_daily} label="오늘의 퍼즐" sub={doneToday ? `완료 · 연속 ${p.save.streak}일` : p.save.streak ? `연속 ${p.save.streak}일째` : '매일 새 문제'} onClick={p.onDaily} dot={!doneToday} />
        <ArtTile img={art.t_levels} label="레벨 고르기" sub={`1 ~ ${MAX_LEVEL}`} onClick={p.onLevels} />
      </nav>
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
    <main className="page art-page levels">
      <h2 className="title">레벨 고르기</h2>
      <div className="medal-count">
        <img src={art.medal} alt="" />
        말랑 메달 <b>{Math.floor(p.save.cleared / 10)}</b> / {Math.floor(MAX_LEVEL / 10)}
        <small>10레벨마다 있는 집중 레벨을 깨면 받아요</small>
      </div>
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
                    {open ? (
                      <span className="lv-num">{lv}</span>
                    ) : isBoss(lv) ? (
                      <img className="lv-medal-big" src={art.medal} alt="집중 레벨" />
                    ) : (
                      <img className="lv-lock" src={art.lock} alt="" />
                    )}
                    {isBoss(lv) && open && <img className={done ? 'lv-medal on' : 'lv-medal'} src={art.medal} alt="집중 레벨" />}
                    {isBoss(lv) && !open && <img className="lv-lock-mini" src={art.lock} alt="" />}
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
  onUseHint: () => void;
  lv?: number;
  challenge?: boolean;
}) {
  const [side, setSide] = useState<Side>('w');
  const [status, setStatus] = useState('intro');
  const [hint, setHint] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [clear, setClear] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [msg, setMsg] = useState('');
  const startStage = useRef(TITLES.indexOf(titleFor(p.save.cleared)));

  // ===== 집중 레벨 (10레벨마다) =====
  const [introDone, setIntroDone] = useState(!p.boss);
  const endIntro = useCallback(() => setIntroDone(true), []);
  const onHit = useCallback(() => {}, []);

  const onSolved = useCallback(() => {
    p.onClear();
    haptic('success');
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

  const items = p.save.hints ?? 0;
  const askHint = async () => {
    if (hint >= 2 || adBusy) return;
    if (items > 0) {
      p.onUseHint();
      setHint((h) => Math.min(2, h + 1));
      return;
    }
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

  // ===== 자랑 카드 · 도전장 =====
  const [brag, setBrag] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState('');
  const flash = (m: string) => {
    setShareMsg(m);
    setTimeout(() => setShareMsg(''), 2600);
  };
  const label = p.lv ? `레벨 ${p.lv}` : '오늘의 퍼즐';
  const openBrag = async () => {
    setBrag('loading');
    try {
      const url = await makeBragCard({
        puzzle: p.puzzle,
        headline: p.challenge ? `도전장 ${label} 성공!` : `${label} 클리어!`,
        cleared: p.save.cleared,
        totalClears: p.save.totalClears,
        streak: p.save.streak,
      });
      setBrag(url);
    } catch {
      setBrag(null);
      flash('카드를 만들지 못했어요. 다시 눌러 주세요');
    }
  };
  const doSave = async () => {
    if (!brag || brag === 'loading') return;
    const r = await saveCard(brag);
    flash(r === 'saved' ? '사진첩에 저장했어요! 인스타에 자랑해요 📸' : r === 'downloaded' ? '이미지를 내려받았어요 📸' : r === 'shared' ? '공유 창을 열었어요' : '저장하지 못했어요. 화면을 길게 눌러 저장해 보세요');
  };
  const dare = async () => {
    const r = await sendChallenge(codeFor(p.puzzle, p.lv), label);
    if (r === 'copied') flash('도전장 링크를 복사했어요! 친구에게 붙여 넣어요');
    else if (r === 'fail') flash('도전장을 보내지 못했어요');
  };

  return (
    <main className={`page art-page play${p.boss ? ' boss' : ''}`}>
      <header className="play-head">
        <div className="play-title">
          {p.boss && <img className="boss-tag-ic" src={art.medal} alt="집중 레벨" />}
          {p.title}
        </div>
        <div className={`turn ${side}`}>
          <i />
          {goalText(p.puzzle, side)}
        </div>
      </header>

      {p.boss && introDone && <div className="focus-strip">🧠 집중 레벨 · 천천히 깊게 생각해 봐요</div>}
      {introDone ? (
        <Board
          puzzle={p.puzzle}
          hint={hint}
          resetKey={resetKey}
          onStatus={setStatus}
          onSolved={onSolved}
          onWrong={onWrong}
          onSide={setSide}
          onHit={onHit}
        />
      ) : (
        <div className="board-ph" />
      )}
      {p.boss && !introDone && <FocusIntro lv={p.lv ?? 0} onStart={endIntro} />}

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
          {adBusy ? (
            '광고 불러오는 중…'
          ) : items > 0 ? (
            <>
              <img className="btn-bulb" src={art.bulb} alt="" />
              {hint === 0 ? '힌트 쓰기' : '힌트 하나 더'} <em className="cnt">{items}</em>
            </>
          ) : hint === 0 ? (
            '▶ 광고 보고 힌트 보기'
          ) : (
            '▶ 광고 보고 힌트 하나 더'
          )}
          {wrong >= 2 && hint === 0 && <span className="dot" />}
        </button>
      </div>
      <p className="small center">{hint === 0 ? (items > 0 ? `보너스 힌트가 ${items}개 있어요. 광고 없이 바로 써요` : '살짝 힌트 볼래요? 👀 짧은 광고를 보면 움직일 말을 알려줘요') : hint === 1 ? '반짝이는 말을 움직여 보세요' : '반짝이는 칸으로 옮겨 보세요'}</p>

      {clear && (
        <div className="overlay">
          <div className="clear-card">
            {TITLES.indexOf(titleFor(p.save.cleared)) > startStage.current ? (
              <>
                <img className="evolve" src={BRAINS[TITLES.indexOf(titleFor(p.save.cleared))]} alt="" />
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
            {p.boss && !p.challenge && <MedalGet count={Math.floor(p.save.cleared / 10)} />}
            {p.save.playsToday === 3 && p.save.playsDate === todayKey() && (
              <div className="bonus-get">
                <img src={art.bulb} alt="" />
                <span>
                  <b>말랑도 3하트 달성!</b>
                  <small>보너스 힌트 +1</small>
                </span>
              </div>
            )}
            <div className="share-row">
              <button className="share-btn brag" onClick={openBrag}>
                <span className="sb-ic">📸</span>
                <b>자랑 카드</b>
                <small>인스타에 올리기</small>
              </button>
              <button className="share-btn dare" onClick={dare}>
                <span className="sb-ic">⚔️</span>
                <b>도전장 보내기</b>
                <small>친구도 풀 수 있을까?</small>
              </button>
            </div>
            {shareMsg && <p className="share-msg">{shareMsg}</p>}
            {p.next ? (
              <button className="art-btn big" onClick={p.next}>
                다음 레벨 도전
              </button>
            ) : null}
            <button className="btn soft" onClick={() => history.back()}>
              {p.next ? '잠깐 쉬기' : '돌아가기'}
            </button>
          </div>
        </div>
      )}
      {brag && (
        <div className="overlay brag-overlay" onClick={() => setBrag(null)}>
          <div className="brag-box" onClick={(e) => e.stopPropagation()}>
            {brag === 'loading' ? <p className="brag-loading">자랑 카드 그리는 중… 🎨</p> : <img className="brag-img" src={brag} alt="자랑 카드" />}
            <div className="brag-actions">
              <button className="art-btn" disabled={brag === 'loading'} onClick={doSave}>
                사진첩에 저장
              </button>
              <button className="btn soft" onClick={() => setBrag(null)}>
                닫기
              </button>
            </div>
            {shareMsg && <p className="share-msg">{shareMsg}</p>}
          </div>
        </div>
      )}
    </main>
  );
}
