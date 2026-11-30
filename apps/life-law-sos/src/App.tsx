import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, EMERGENCY, GROUPS, GUIDES, UPDATED, type Guide, type Help } from './data';
import logo from './icons/logo.webp';

const ICONS = import.meta.glob('./icons/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const icon = (id: string) => ICONS[`./icons/${id}.webp`];
import { Device, generateHapticFeedback } from '@apps-in-toss/web-framework';
import { attachBanner, bannerSupported } from './ads';
import './App.css';

type View = { name: 'home' } | { name: 'cat'; id: string } | { name: 'guide'; id: string } | { name: 'saved' } | { name: 'sos' } | { name: 'about' };

const LS_SAVED = 'lawsos.saved';
const LS_CHECK = 'lawsos.check';
const LS_RECENT = 'lawsos.recent';

function load<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
function save(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* 저장 못 해도 앱은 그대로 써요 */
  }
}

function tap() {
  try {
    void generateHapticFeedback({ type: 'tickWeak' }).catch(() => {});
  } catch {
    /* 토스 밖 */
  }
}

function call(tel: string) {
  tap();
  const url = `tel:${tel.replace(/[^0-9]/g, '')}`;
  try {
    void Device.openURL(url).catch(() => {
      window.location.href = url;
    });
  } catch {
    window.location.href = url;
  }
}

function copy(text: string, done: (msg: string) => void) {
  tap();
  const ok = () => done('주소를 복사했어요. 인터넷 창에 붙여넣어 주세요.');
  try {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(ok, () => fallback());
      return;
    }
  } catch {
    /* 아래 방법으로 */
  }
  fallback();
  function fallback() {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand('copy');
      ok();
    } catch {
      done(text);
    }
    t.remove();
  }
}

const byId = new Map(GUIDES.map((g) => [g.id, g]));
const catById = new Map(CATEGORIES.map((c) => [c.id, c]));

export default function App() {
  const [view, setView] = useState<View>(() => (history.state?.v as View) ?? { name: 'home' });
  const [saved, setSaved] = useState<string[]>(() => load(LS_SAVED, []));
  const [checks, setChecks] = useState<Record<string, number[]>>(() => load(LS_CHECK, {}));
  const [recent, setRecent] = useState<string[]>(() => load(LS_RECENT, []));
  const [toast, setToast] = useState('');
  const depth = useRef(0);

  useEffect(() => {
    if (!history.state?.v) history.replaceState({ v: { name: 'home' } }, '');
    const onPop = (e: PopStateEvent) => {
      depth.current = Math.max(0, depth.current - 1);
      setView((e.state?.v as View) ?? { name: 'home' });
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (v: View) => {
    tap();
    if (v.name === 'guide') {
      const r = [v.id, ...recent.filter((x) => x !== v.id)].slice(0, 6);
      setRecent(r);
      save(LS_RECENT, r);
    }
    history.pushState({ v }, '');
    depth.current += 1;
    setView(v);
    window.scrollTo(0, 0);
  };
  const tab = (v: View) => {
    tap();
    history.replaceState({ v }, '');
    setView(v);
    window.scrollTo(0, 0);
  };

  const back = () => {
    tap();
    if (depth.current > 0) history.back();
    else tab({ name: 'home' });
  };
  const isTab = view.name === 'home' || view.name === 'saved' || view.name === 'sos';

  const toggleSave = (id: string) => {
    tap();
    const on = saved.includes(id);
    const next = on ? saved.filter((x) => x !== id) : [id, ...saved];
    setSaved(next);
    save(LS_SAVED, next);
    setToast(on ? '저장함에서 뺐어요' : '저장함에 담았어요. 급할 때 바로 찾을 수 있어요');
  };

  const toggleCheck = (gid: string, i: number) => {
    tap();
    const cur = checks[gid] ?? [];
    const next = { ...checks, [gid]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] };
    setChecks(next);
    save(LS_CHECK, next);
  };


  return (
    <div className="app">
      {!isTab && (
        <div className="topbar">
          <button className="back" onClick={back} aria-label="뒤로가기">
            <span>‹</span>뒤로
          </button>
          <button className="home-btn" onClick={() => tab({ name: 'home' })}>
            ⌂ 홈
          </button>
        </div>
      )}
      {view.name === 'home' && <Home go={go} recent={recent} />}
      {view.name === 'cat' && <CatPage id={view.id} go={go} />}
      {view.name === 'guide' && (
        <GuidePage
          g={byId.get(view.id)!}
          saved={saved.includes(view.id)}
          onSave={() => toggleSave(view.id)}
          checks={checks[view.id] ?? []}
          onCheck={(i) => toggleCheck(view.id, i)}
          go={go}
          toast={setToast}
        />
      )}
      {view.name === 'saved' && <Saved ids={saved} go={go} />}
      {view.name === 'sos' && <Sos toast={setToast} />}
      {view.name === 'about' && <About />}

      {isTab && (
        <nav className="tabbar">
          <button className={view.name === 'home' ? 'on' : ''} onClick={() => tab({ name: 'home' })}>
            <span className="ti">⌂</span>홈
          </button>
          <button className={view.name === 'saved' ? 'on' : ''} onClick={() => tab({ name: 'saved' })}>
            <span className="ti">★</span>저장함{saved.length > 0 && <em>{saved.length}</em>}
          </button>
          <button className={view.name === 'sos' ? 'on sos' : 'sos'} onClick={() => tab({ name: 'sos' })}>
            <span className="ti">☎</span>긴급전화
          </button>
        </nav>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Home({ go, recent }: { go: (v: View) => void; recent: string[] }) {
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const s = q.trim().replace(/\s+/g, '');
    if (!s) return [];
    return GUIDES.filter((g) =>
      (g.title + g.summary + (g.keywords ?? '') + catById.get(g.cat)!.name).replace(/\s+/g, '').includes(s),
    );
  }, [q]);

  return (
    <main className="page home">
      <header className="hero">
        <img className="hero-logo" src={logo} alt="" />
        <div>
          <p className="hero-sub">급할 때 꺼내 보는</p>
          <h1>생활법 SOS</h1>
        </div>
      </header>
      <p className="hero-desc">당황스러운 순간, <b>지금 해야 할 일</b>부터 순서대로 알려드려요.</p>

      <div className="search">
        <span className="search-ic">🔍</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="무슨 일이 있었나요? (예: 보증금, 합의서)" />
        {q && (
          <button className="search-x" onClick={() => setQ('')} aria-label="지우기">
            ✕
          </button>
        )}
      </div>

      {q ? (
        <section className="sec">
          <h2 className="sec-t">검색 결과 {results.length}개</h2>
          {results.length === 0 && <p className="empty">맞는 상황을 못 찾았어요. 다른 말로 찾아보거나 아래 무료 상담(132)을 이용해 보세요.</p>}
          <div className="list">
            {results.map((g) => (
              <GuideRow key={g.id} g={g} go={go} />
            ))}
          </div>
        </section>
      ) : (
        <>
          <h2 className="sec-t big">어떤 일이 생겼나요?</h2>
          {GROUPS.map((gr) => (
            <section key={gr.id} className="group" style={{ ['--gc' as string]: gr.color }}>
              <div className="group-h">
                <b>{gr.name}</b>
                <small>{gr.desc}</small>
              </div>
              <div className="cats">
                {gr.cats.map((cid) => {
                  const c = catById.get(cid)!;
                  const n = GUIDES.filter((g) => g.cat === cid).length;
                  return (
                    <button key={cid} className="cat" onClick={() => go({ name: 'cat', id: cid })}>
                      <img className="cat-ic" src={icon(cid)} alt="" />
                      <span className="cat-txt">
                        <b>{c.name}</b>
                        <small>{c.desc}</small>
                      </span>
                      <em className="cat-n">{n}</em>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {recent.length > 0 && (
            <section className="sec">
              <h2 className="sec-t">최근 본 상황</h2>
              <div className="list">
                {recent
                  .map((id) => byId.get(id))
                  .filter(Boolean)
                  .slice(0, 3)
                  .map((g) => (
                    <GuideRow key={g!.id} g={g!} go={go} />
                  ))}
              </div>
            </section>
          )}

          <section className="sec">
            <h2 className="sec-t">많이 찾는 상황</h2>
            <div className="list">
              {['car-insurer', 'scam-phishing', 'house-deposit', 'debt-collection', 'work-wage'].map((id) => (
                <GuideRow key={id} g={byId.get(id)!} go={go} />
              ))}
            </div>
          </section>

          <Banner />
          <button className="free" onClick={() => call('132')}>
            <span>⚖️</span>
            <div>
              <b>혼자 판단하기 어렵다면</b>
              <small>대한법률구조공단 무료 법률상담 132</small>
            </div>
            <i>전화</i>
          </button>
        </>
      )}

      <Notice go={go} />
    </main>
  );
}

function GuideRow({ g, go }: { g: Guide; go: (v: View) => void }) {
  const c = catById.get(g.cat)!;
  return (
    <button className="row" onClick={() => go({ name: 'guide', id: g.id })}>
      <span className="row-ic" style={{ background: c.color + '14' }}>
        <img src={icon(c.id)} alt="" />
      </span>
      <span className="row-txt">
        <b>{g.title}</b>
        <small>{g.summary}</small>
      </span>
      <span className="chev">›</span>
    </button>
  );
}

function CatPage({ id, go }: { id: string; go: (v: View) => void }) {
  const c = catById.get(id)!;
  const list = GUIDES.filter((g) => g.cat === id);
  return (
    <main className="page">
      <header className="cat-head">
        <img className="cat-big" src={icon(c.id)} alt="" />
        <h1>{c.name}</h1>
        <p>{list.length}가지 상황을 정리했어요</p>
      </header>
      <div className="list">
        {list.map((g) => (
          <GuideRow key={g.id} g={g} go={go} />
        ))}
      </div>
      <Banner />
      <Notice go={go} />
    </main>
  );
}

function GuidePage({
  g,
  saved,
  onSave,
  checks,
  onCheck,
  go,
  toast,
}: {
  g: Guide;
  saved: boolean;
  onSave: () => void;
  checks: number[];
  onCheck: (i: number) => void;
  go: (v: View) => void;
  toast: (s: string) => void;
}) {
  const c = catById.get(g.cat)!;
  const done = checks.length;
  return (
    <main className="page guide">
      <div className="g-cat" style={{ color: c.color }}>
        <img src={icon(c.id)} alt="" />
        {c.name}
      </div>
      <h1 className="g-title">{g.title}</h1>
      <p className="g-sum">{g.summary}</p>
      <button className={'save-btn' + (saved ? ' on' : '')} onClick={onSave}>
        {saved ? '★ 저장됨' : '☆ 저장해두기'}
      </button>

      <section className="box now">
        <div className="box-h">
          <h2>🚨 지금 할 일</h2>
          <span className="prog">
            {done}/{g.now.length}
          </span>
        </div>
        <p className="hint">👇 끝낸 일은 <b>눌러서 체크</b>해 두세요</p>
        <ol className="steps">
          {g.now.map((s, i) => (
            <li key={i} className={checks.includes(i) ? 'done' : ''} onClick={() => onCheck(i)}>
              <span className="num">{checks.includes(i) ? '✓' : i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="box dont">
        <h2>⛔ 이건 하지 마세요</h2>
        <ul>
          {g.dont.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </section>

      {g.deadlines && (
        <section className="box deadline">
          <h2>⏰ 놓치면 안 되는 기한</h2>
          <ul>
            {g.deadlines.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      {g.docs && (
        <section className="box">
          <h2>📂 챙겨둘 서류·증거</h2>
          <ul className="chips">
            {g.docs.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      {g.next && (
        <section className="box">
          <h2>➡️ 그다음 순서</h2>
          <ul>
            {g.next.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      {g.tips && (
        <section className="box tip">
          <h2>💡 알아두면 좋아요</h2>
          <ul>
            {g.tips.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="box help">
        <h2>☎️ 도움받을 곳</h2>
        {g.help.map((h, i) => (
          <HelpRow key={i} h={h} toast={toast} />
        ))}
      </section>

      <section className="src">
        <h3>정리한 근거</h3>
        {g.sources.map((s, i) => (
          <button key={i} onClick={() => copy(s.url, toast)}>
            {s.name} <span>주소 복사</span>
          </button>
        ))}
        <p>{UPDATED} 기준으로 정리했어요. 법과 제도는 바뀔 수 있으니 중요한 결정 전에는 꼭 해당 기관에 확인하세요.</p>
      </section>

      <Banner />

      <div className="more">
        <h3>{c.name}의 다른 상황</h3>
        <div className="list">
          {GUIDES.filter((x) => x.cat === g.cat && x.id !== g.id).map((x) => (
            <GuideRow key={x.id} g={x} go={go} />
          ))}
          {GUIDES.filter((x) => x.cat === g.cat && x.id !== g.id).length === 0 && (
            <button className="row ghost" onClick={() => go({ name: 'home' })}>
              <span className="row-txt">
                <b>다른 카테고리 보기</b>
              </span>
              <span className="chev">›</span>
            </button>
          )}
        </div>
      </div>
      <Notice go={go} />
    </main>
  );
}

function HelpRow({ h, toast }: { h: Help; toast: (s: string) => void }) {
  return (
    <div className="help-row">
      <div className="help-name">
        <b>{h.name}</b>
        {h.tel && <small>{h.tel}</small>}
        {!h.tel && h.url && <small>{h.url.replace(/^https?:\/\//, '')}</small>}
      </div>
      {h.tel ? (
        <button className="call" onClick={() => call(h.tel!)}>
          전화
        </button>
      ) : h.url ? (
        <button className="copy" onClick={() => copy(h.url!, toast)}>
          주소 복사
        </button>
      ) : null}
    </div>
  );
}

function Saved({ ids, go }: { ids: string[]; go: (v: View) => void }) {
  const list = ids.map((id) => byId.get(id)).filter(Boolean) as Guide[];
  return (
    <main className="page">
      <header className="tab-head">
        <h1>저장함</h1>
        <p>급할 때 바로 꺼내 볼 상황을 모아둬요</p>
      </header>
      {list.length === 0 ? (
        <div className="empty-box">
          <div className="empty-ic">☆</div>
          <b>아직 저장한 상황이 없어요</b>
          <p>상황 화면에서 "저장해두기"를 누르면 여기에 모여요. 사고 났을 때 저장한 글을 못 찾는 일이 없도록요.</p>
          <button className="primary" onClick={() => go({ name: 'home' })}>
            상황 둘러보기
          </button>
        </div>
      ) : (
        <div className="list">
          {list.map((g) => (
            <GuideRow key={g.id} g={g} go={go} />
          ))}
          <Banner />
        </div>
      )}
    </main>
  );
}

function Sos({ toast }: { toast: (s: string) => void }) {
  return (
    <main className="page">
      <header className="tab-head">
        <h1>긴급전화</h1>
        <p>누르면 바로 전화를 걸 수 있어요</p>
      </header>
      <div className="sos-big">
        <button onClick={() => call('112')}>
          <b>112</b>
          <small>경찰</small>
        </button>
        <button onClick={() => call('119')}>
          <b>119</b>
          <small>화재·구급</small>
        </button>
      </div>
      <section className="box help">
        {EMERGENCY.slice(2).map((h, i) => (
          <HelpRow key={i} h={h} toast={toast} />
        ))}
        <HelpRow h={{ name: '경찰 민원상담 (사이버범죄 상담)', tel: '182' }} toast={toast} />
        <HelpRow h={{ name: '근로복지공단 (산재·대지급금)', tel: '1588-0075' }} toast={toast} />
        <HelpRow h={{ name: '신용회복위원회', tel: '1600-5500' }} toast={toast} />
        <HelpRow h={{ name: '층간소음 이웃사이센터', tel: '1661-2642' }} toast={toast} />
        <HelpRow h={{ name: '디지털성범죄피해자지원센터', tel: '02-735-8994' }} toast={toast} />
        <HelpRow h={{ name: '한국의료분쟁조정중재원', tel: '1670-2545' }} toast={toast} />
        <HelpRow h={{ name: '개인정보침해 신고센터', tel: '118' }} toast={toast} />
      </section>
    </main>
  );
}

function About() {
  return (
    <main className="page">
      <header className="tab-head">
        <h1>꼭 읽어주세요</h1>
      </header>
      <section className="box">
        <ul>
          <li>생활법 SOS는 공공기관과 법령에 나온 일반적인 대응 방법을 쉽게 정리한 정보 서비스예요.</li>
          <li>변호사의 법률 상담이나 법률 자문이 아니에요. 사람마다 상황이 달라 결과도 달라질 수 있어요.</li>
          <li>중요한 결정(합의, 소송, 서명 등) 전에는 대한법률구조공단(132)이나 전문가에게 꼭 확인하세요.</li>
          <li>{UPDATED} 기준 내용이에요. 법과 제도는 바뀔 수 있어요.</li>
          <li>저장함과 체크 기록은 이 기기에만 저장되고, 따로 수집하지 않아요.</li>
        </ul>
      </section>
      <p className="contact">문의: zzebi.studio@gmail.com</p>
    </main>
  );
}

function Notice({ go }: { go: (v: View) => void }) {
  return (
    <button className="notice" onClick={() => go({ name: 'about' })}>
      이 앱은 일반적인 정보 안내이며 법률 자문이 아니에요. 자세히 보기 ›
    </button>
  );
}

/** 본문 끝에 들어가는 배너 광고. 광고가 없으면 자리를 비워요. */
function Banner() {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    return attachBanner(ref.current, () => setFailed(true));
  }, []);
  if (failed || !bannerSupported()) return null;
  return (
    <div className="ad-slot">
      <span className="ad-label">광고</span>
      <div ref={ref} className="ad-inner" />
    </div>
  );
}
