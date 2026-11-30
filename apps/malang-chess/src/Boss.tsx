// 보스 레벨 연출: 등장 경고 → 정답마다 보스에게 타격 → 마지막 수에 콰광 격파
import { useEffect, useState, type CSSProperties } from 'react';
import art from './art';
import { P, SHARDS } from './Shatter';
import { sfx } from './sound';

/** 등장 연출 (약 2.3초, 누르면 건너뛰기) */
export function BossIntro({ lv, hp, onDone }: { lv: number; hp: number; onDone: () => void }) {
  useEffect(() => {
    sfx('bossAlarm', 0.9);
    const t = setTimeout(onDone, 2300);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="boss-intro" onClick={onDone}>
      <div className="bi-flash" />
      <div className="bi-stripe top">
        <span>WARNING ⚠ WARNING ⚠ WARNING ⚠ WARNING ⚠ WARNING ⚠ WARNING ⚠</span>
      </div>
      <div className="bi-center">
        <img className="bi-devil" src={art.devil} alt="" />
        <p className="bi-title">보스 등장!</p>
        <p className="bi-sub">
          레벨 {lv} · 좋은 수 {hp}번으로 쓰러뜨려요
        </p>
      </div>
      <div className="bi-stripe bottom">
        <span>⚠ WARNING ⚠ WARNING ⚠ WARNING ⚠ WARNING ⚠ WARNING ⚠ WARNING</span>
      </div>
    </div>
  );
}

/** 보드 위 보스 체력바 */
export function BossBar({ hp, max, hitKey, dead }: { hp: number; max: number; hitKey: number; dead: boolean }) {
  return (
    <div className={`boss-bar${dead ? ' dead' : ''}`}>
      <div className="bb-devil-wrap">
        <img key={hitKey} className={hitKey ? 'bb-devil hit' : 'bb-devil'} src={art.devil} alt="보스" />
        {hitKey > 0 && !dead && (
          <b key={`d${hitKey}`} className="bb-dmg">
            -1
          </b>
        )}
        {dead && <BossBurst />}
      </div>
      <div className="bb-info">
        <span className="bb-name">악마 보스</span>
        <div className="bb-hp">
          {Array.from({ length: max }, (_, i) => (
            <i key={i} className={i < hp ? 'on' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}

function BossBurst() {
  const s = 64;
  return (
    <div className="boss-burst">
      <i className="bb-boom" />
      {SHARDS.map((t, i) => {
        const pts = t.map((k) => P[k]);
        const cx = pts.reduce((a, p) => a + p[0], 0) / 3 - 50;
        const cy = pts.reduce((a, p) => a + p[1], 0) / 3 - 50;
        const len = Math.hypot(cx, cy) || 1;
        const st = {
          backgroundImage: `url(${art.devil})`,
          clipPath: `polygon(${pts.map((p) => `${p[0]}% ${p[1]}%`).join(',')})`,
          '--dx': `${(cx / len) * s * 1.6}px`,
          '--dy': `${(cy / len) * s * 1.2 - s * 0.5}px`,
          '--fall': `${s * 2.2}px`,
          '--rot': `${(i % 2 ? 1 : -1) * (180 + ((i * 53) % 200))}deg`,
        } as CSSProperties;
        return <i key={i} className="sh-shard boss" style={st} />;
      })}
    </div>
  );
}

/** 격파 배너 */
export function BossDown() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 1500);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="boss-down">
      <p>보스 격파!</p>
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i % 6) * 60}ms`, background: ['#ff5d5d', '#ffd84d', '#7de0ff', '#ff9fc0', '#9dff8a'][i % 5] } as CSSProperties} />
      ))}
    </div>
  );
}
