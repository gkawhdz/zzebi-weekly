// 집중 레벨: 10레벨마다 조금 더 어려운 퍼즐. 깨면 말랑 메달을 받아요.
import { useEffect } from 'react';
import art from './art';
import { sfx } from './sound';
import { haptic } from './haptic';
import { MAX_LEVEL } from './game';

export function FocusIntro({ lv, onStart }: { lv: number; onStart: () => void }) {
  return (
    <div className="overlay focus-intro">
      <div className="clear-card focus-card">
        <img className="focus-medal" src={art.medal} alt="" />
        <h2>레벨 {lv} · 집중 레벨</h2>
        <p className="small">
          10레벨마다 찾아오는 조금 더 어려운 퍼즐이에요.
          <br />
          숨 한 번 크게 쉬고, 천천히 생각해 봐요 🧠
        </p>
        <p className="focus-reward">깨면 말랑 메달을 받아요</p>
        <button className="art-btn big" onClick={onStart}>
          시작하기
        </button>
      </div>
    </div>
  );
}

export function MedalGet({ count }: { count: number }) {
  useEffect(() => {
    sfx('chime', 1);
    haptic('confetti');
  }, []);
  return (
    <div className="medal-get">
      <img src={art.medal} alt="" />
      <span>
        <b>말랑 메달 획득!</b>
        <small>
          모은 메달 {count} / {Math.floor(MAX_LEVEL / 10)}
        </small>
      </span>
    </div>
  );
}
