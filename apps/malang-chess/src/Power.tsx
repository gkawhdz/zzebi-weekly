// 체스 전투력 측정 화면: 소개 → 10문제 → 결과
import { useCallback, useEffect, useRef, useState } from 'react';
import Board from './Board';
import art, { TIER_IMG } from './art';
import { goalText, todayKey, type Puzzle } from './game';
import { finalPower, grade, newState, pickNext, QUESTIONS, TIERS, tierFor, TIME_LIMIT, type PowerState } from './power';
import { showReward, preloadReward } from './ads';
import { sfx } from './sound';
import { haptic } from './haptic';
import { makePowerCard } from './card';
import { saveCard, sendPowerDare } from './share';
import type { Save } from './store';
import type { Side } from './sprites';

type Phase = 'intro' | 'test' | 'result';

export default function Power(p: { save: Save; onResult: (power: number) => void; rival?: number }) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [st, setSt] = useState<PowerState>(newState);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [result, setResult] = useState<{ power: number; correct: number; best: boolean } | null>(null);
  const [adBusy, setAdBusy] = useState(false);
  const today = todayKey();
  const freeToday = p.save.powerDate !== today;

  useEffect(() => {
    preloadReward();
  }, []);

  const start = async () => {
    if (!freeToday) {
      setAdBusy(true);
      const r = await showReward();
      setAdBusy(false);
      if (r === 'closed') return;
    }
    const s0 = newState();
    setPuzzle(pickNext(s0));
    setSt(s0);
    setPhase('test');
  };

  const finish = (s: PowerState) => {
    const power = finalPower(s);
    const best = power > (p.save.powerBest ?? 0);
    setResult({ power, correct: s.correct, best });
    p.onResult(power);
    setPhase('result');
  };

  const answer = (solved: boolean) => {
    if (!puzzle) return;
    const s = grade(st, puzzle, solved);
    setSt(s);
    if (s.n >= QUESTIONS) {
      setTimeout(() => finish(s), 700);
      return;
    }
    setTimeout(() => setPuzzle(pickNext(s)), 700);
  };

  if (phase === 'intro')
    return (
      <main className="page art-page power-page">
        <h1 className="title">체스 전투력 측정</h1>
        <img className="pw-hero" src={art.i_power} alt="" />
        {p.rival ? (
          <div className="pw-rival">
            친구의 전투력 <b>{p.rival.toLocaleString()}</b>
            <br />
            이길 수 있을까요? 🔥
          </div>
        ) : null}
        <div className="panel-art pw-rule">
          <p>
            <b>{QUESTIONS}문제</b>를 풀어요. 맞히면 더 어려운 문제, 틀리면 쉬운 문제가 나와요.
          </p>
          <p>
            한 문제에 <b>{TIME_LIMIT}초</b>, 한 번 틀리면 그 문제는 끝이에요. 힌트는 없어요!
          </p>
          <p className="small">실제 체스 퍼즐 난이도(레이팅)로 실력을 재요.</p>
        </div>
        <div className="pw-tiers">
          {TIERS.map((t) => {
            const mine = !!p.save.powerBest && tierFor(p.save.powerBest).key === t.key;
            return (
              <div key={t.key} className={mine ? 'pw-tcol mine' : 'pw-tcol'} style={{ ['--tc' as string]: t.color }}>
                {mine && <em className="pw-me">내 등급</em>}
                <img src={TIER_IMG[t.key]} alt="" />
                <b>{t.name === '그랜드마스터' ? '그랜드' : t.name}</b>
                <small>{t.min ? `${t.min.toLocaleString()}~` : '~799'}</small>
              </div>
            );
          })}
        </div>
        {p.save.powerBest ? (
          <p className="pw-best">
            내 최고 전투력 <b>{p.save.powerBest.toLocaleString()}</b> · {tierFor(p.save.powerBest).name}
          </p>
        ) : null}
        <button className="art-btn big" onClick={start} disabled={adBusy}>
          {adBusy ? '광고 불러오는 중…' : freeToday ? '측정 시작!' : '▶ 광고 보고 다시 측정'}
        </button>
        {!freeToday && <p className="small center">측정은 하루 한 번 무료예요</p>}
      </main>
    );

  if (phase === 'test' && puzzle)
    return <PowerQuestion key={puzzle.id} puzzle={puzzle} n={st.n} correct={st.correct} onAnswer={answer} />;

  if (phase === 'result' && result) return <PowerResult {...result} save={p.save} rival={p.rival} onAgain={() => setPhase('intro')} />;
  return null;
}

function PowerQuestion(p: { puzzle: Puzzle; n: number; correct: number; onAnswer: (solved: boolean) => void }) {
  const [side, setSide] = useState<Side>('w');
  const [left, setLeft] = useState(TIME_LIMIT);
  const [mark, setMark] = useState<null | 'o' | 'x'>(null);
  const done = useRef(false);
  const [status, setStatus] = useState('intro');

  const end = useCallback(
    (solved: boolean) => {
      if (done.current) return;
      done.current = true;
      setMark(solved ? 'o' : 'x');
      sfx(solved ? 'chime' : 'pop', 0.9);
      haptic(solved ? 'success' : 'error');
      p.onAnswer(solved);
    },
    [p],
  );

  useEffect(() => {
    if (status === 'intro' || status === 'opp') return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [status]);
  useEffect(() => {
    if (left <= 0) end(false);
  }, [left, end]);

  return (
    <main className="page art-page play power-play">
      <header className="play-head">
        <div className="play-title">
          실력 측정 {p.n + 1}/{QUESTIONS}
        </div>
        <div className={`turn ${side}`}>
          <i />
          {goalText(p.puzzle, side)}
        </div>
      </header>
      <div className="pw-progress">
        {Array.from({ length: QUESTIONS }, (_, i) => (
          <i key={i} className={i < p.n ? 'done' : i === p.n ? 'now' : ''} />
        ))}
      </div>
      <div className="pw-timer">
        <i style={{ width: `${(Math.max(0, left) / TIME_LIMIT) * 100}%` }} className={left <= 10 ? 'hurry' : ''} />
        <span>⏱ {Math.max(0, left)}초</span>
      </div>
      <Board puzzle={p.puzzle} hint={0} resetKey={0} onStatus={setStatus} onSolved={() => end(true)} onWrong={() => end(false)} onSide={setSide} />
      <div className="play-actions">
        <button className="btn soft" onClick={() => end(false)} disabled={!!mark}>
          모르겠어요 (넘기기)
        </button>
      </div>
      {mark && <div className={`pw-mark ${mark}`}>{mark === 'o' ? '정답!' : '아쉬워요'}</div>}
    </main>
  );
}

function PowerResult(p: { power: number; correct: number; best: boolean; save: Save; rival?: number; onAgain: () => void }) {
  const t = tierFor(p.power);
  const [shown, setShown] = useState(0);
  const [card, setCard] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / 1700);
      setShown(Math.round(p.power * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        sfx('chime', 1);
        haptic('confetti');
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [p.power]);
  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 2600);
  };
  const brag = async () => {
    setCard('loading');
    try {
      setCard(await makePowerCard({ power: p.power, correct: p.correct, best: Math.max(p.power, p.save.powerBest ?? 0) }));
    } catch {
      setCard(null);
      flash('카드를 만들지 못했어요');
    }
  };
  const save = async () => {
    if (!card || card === 'loading') return;
    const r = await saveCard(card);
    flash(r === 'saved' ? '사진첩에 저장했어요! 인스타에 자랑해요 📸' : r === 'downloaded' ? '이미지를 내려받았어요 📸' : r === 'shared' ? '공유 창을 열었어요' : '저장하지 못했어요');
  };
  const dare = async () => {
    const r = await sendPowerDare(p.power);
    if (r === 'copied') flash('대결 링크를 복사했어요! 친구에게 붙여 넣어요');
    else if (r === 'fail') flash('보내지 못했어요');
  };
  return (
    <main className="page art-page power-page result">
      <p className="pw-label">나의 체스 전투력</p>
      <div className="pw-emblem-wrap" style={{ ['--tc' as string]: t.color }}>
        <i className="pw-rays" />
        <img className="pw-emblem" src={TIER_IMG[t.key]} alt={t.name} />
      </div>
      <div className="pw-number" style={{ color: t.color }}>
        {shown.toLocaleString()}
      </div>
      <div className="pw-tier" style={{ background: t.color }}>
        {t.name}
      </div>
      {p.best && <div className="pw-new">최고 기록 갱신! 🎉</div>}
      <p className="pw-sub">
        {QUESTIONS}문제 중 <b>{p.correct}문제</b> 정답
        {p.rival ? (
          <>
            <br />
            {p.power > p.rival ? `친구(${p.rival.toLocaleString()})를 이겼어요! 😎` : p.power === p.rival ? '친구와 동점이에요! 🤝' : `친구(${p.rival.toLocaleString()})에게 ${(p.rival - p.power).toLocaleString()} 모자라요 ㅠㅠ`}
          </>
        ) : null}
      </p>
      <div className="share-row">
        <button className="share-btn brag" onClick={brag}>
          <span className="sb-ic">📸</span>
          <b>전투력 자랑</b>
          <small>인스타에 올리기</small>
        </button>
        <button className="share-btn dare" onClick={dare}>
          <span className="sb-ic">⚔️</span>
          <b>대결 신청</b>
          <small>친구 전투력은?</small>
        </button>
      </div>
      {msg && <p className="share-msg">{msg}</p>}
      <button className="btn soft" onClick={p.onAgain}>
        다시 측정하기
      </button>
      <button className="btn soft" onClick={() => history.back()}>
        홈으로
      </button>
      {card && (
        <div className="overlay brag-overlay" onClick={() => setCard(null)}>
          <div className="brag-box" onClick={(e) => e.stopPropagation()}>
            {card === 'loading' ? <p className="brag-loading">자랑 카드 그리는 중… 🎨</p> : <img className="brag-img" src={card} alt="전투력 카드" />}
            <div className="brag-actions">
              <button className="art-btn" disabled={card === 'loading'} onClick={save}>
                사진첩에 저장
              </button>
              <button className="btn soft" onClick={() => setCard(null)}>
                닫기
              </button>
            </div>
            {msg && <p className="share-msg">{msg}</p>}
          </div>
        </div>
      )}
    </main>
  );
}
