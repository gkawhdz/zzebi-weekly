import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, EMERGENCY, GROUPS, GUIDES, SYNONYMS, type Guide, type Help } from './data';
import { pickQuiz, tier, type Q } from './quiz';
import { readIncoming, shareGuide, shareQuiz } from './share';
import { LANGS, catDesc, langLabel, catName, getLang, grpDesc, grpName, guideTitleIn, helpName, lg, setLang, t, type Lang } from './i18n';
import logo from './icons/logo.webp';

const ICONS = import.meta.glob('./icons/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const icon = (id: string) => ICONS[`./icons/${id}.webp`];
import { Device } from '@apps-in-toss/web-framework';
import { isSoundOn, setSoundOn } from './feedback';
import { attachBanner, bannerSupported } from './ads';
import './App.css';

type View = { name: 'home' } | { name: 'cat'; id: string } | { name: 'guide'; id: string } | { name: 'saved' } | { name: 'sos' } | { name: 'about' } | { name: 'quiz'; friend?: number };

/** 토스 앱 안에서는 토스 상단 내비게이션 바의 뒤로가기만 써요 (자체 뒤로가기 바는 웹에서만) */
const IN_TOSS = (() => {
  try {
    return !!(window as unknown as { __appsInTossConstants?: unknown }).__appsInTossConstants;
  } catch {
    return false;
  }
})();

const LS_SAVED = 'lawsos.saved';
const LS_CHECK = 'lawsos.check';
const LS_RECENT = 'lawsos.recent';
const LS_BRIEF = 'lawsos.brief';
const LS_BEST = 'lawsos.quizBest';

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

/** 진동·소리는 feedback.ts에서 모든 버튼에 한 번에 적용돼요 */
function tap() {}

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
  const ok = () => done(t('copied'));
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

const TEXT_CACHE: Partial<Record<Lang, Map<string, string>>> = {};
function textMap(): Map<string, string> {
  const l = getLang();
  if (!TEXT_CACHE[l]) {
    TEXT_CACHE[l] = new Map(
      GUIDES.map((g) => {
        const x = lg(g);
        const c = catById.get(g.cat)!;
        const extra = l === 'ko' ? '' : x.title + x.summary + x.now.join('') + catName(c.id, c.name);
        return [g.id, (g.title + g.summary + (g.keywords ?? '') + c.name + extra).replace(/\s+/g, '').toLowerCase()];
      }),
    );
  }
  return TEXT_CACHE[l]!;
}

/** 말끝(을/를/했어요…)을 덜어 낸 후보와 동의어까지 넓혀서 찾아요 */
function expand(tok: string): string[] {
  const out = new Set<string>([tok]);
  for (let cut = 1; cut <= 3 && tok.length - cut >= 2; cut++) out.add(tok.slice(0, tok.length - cut));
  for (const [k, v] of Object.entries(SYNONYMS)) {
    if (tok.includes(k.toLowerCase())) v.forEach((x) => out.add(x.toLowerCase()));
  }
  return [...out];
}

function searchGuides(q: string): Guide[] {
  const whole = q.replace(/\s+/g, '').toLowerCase();
  if (!whole) return [];
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  const ex = toks.map(expand);
  const scored = GUIDES.map((g) => {
    const tx = textMap().get(g.id)!;
    let hits = tx.includes(whole) ? toks.length + 1 : 0;
    for (const alts of ex) if (alts.some((a) => tx.includes(a))) hits += 1;
    const ttl = lg(g).title.replace(/\s+/g, '').toLowerCase();
    if (ex.some((alts) => alts.some((a) => ttl.includes(a)))) hits += 0.5;
    return { g, hits };
  }).filter((x) => x.hits > 0);
  scored.sort((a, b) => b.hits - a.hits);
  return scored.slice(0, 12).map((x) => x.g);
}

export default function App() {
  const [view, setView] = useState<View>(() => {
    if (history.state?.v) return history.state.v as View;
    const inc = readIncoming();
    if (inc.guide && byId.has(inc.guide)) return { name: 'guide', id: inc.guide };
    if (inc.quiz !== undefined) return { name: 'quiz', friend: inc.quiz };
    return { name: 'home' };
  });
  const [brief, setBrief] = useState<boolean>(() => load(LS_BRIEF, false));
  const [lang, setLangState] = useState<Lang>(getLang());
  const changeLang = (l: Lang) => {
    tap();
    setLang(l);
    setLangState(l);
  };
  const [saved, setSaved] = useState<string[]>(() => load(LS_SAVED, []));
  const [checks, setChecks] = useState<Record<string, number[]>>(() => load(LS_CHECK, {}));
  const [recent, setRecent] = useState<string[]>(() => load(LS_RECENT, []));
  const [toast, setToast] = useState('');
  const depth = useRef(0);

  useEffect(() => {
    if (!history.state?.v) history.replaceState({ v: view }, '');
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
  const isTab = view.name === 'home' || view.name === 'saved' || view.name === 'sos' || view.name === 'quiz';

  const toggleSave = (id: string) => {
    tap();
    const on = saved.includes(id);
    const next = on ? saved.filter((x) => x !== id) : [id, ...saved];
    setSaved(next);
    save(LS_SAVED, next);
    setToast(on ? t('unsaved') : t('saved'));
  };

  const toggleCheck = (gid: string, i: number) => {
    tap();
    const cur = checks[gid] ?? [];
    const next = { ...checks, [gid]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] };
    setChecks(next);
    save(LS_CHECK, next);
  };

  const resetCheck = (gid: string) => {
    tap();
    const next = { ...checks };
    delete next[gid];
    setChecks(next);
    save(LS_CHECK, next);
    setToast(t('cleared'));
  };

  const toggleBrief = (v: boolean) => {
    tap();
    setBrief(v);
    save(LS_BRIEF, v);
  };


  return (
    <div className="app" key={lang}>
      {!IN_TOSS && (!isTab || view.name === 'quiz') && (
        <div className="topbar">
          <button className="back" onClick={back} aria-label={t('back')}>
            <span>‹</span>{t('back')}
          </button>
          <button className="home-btn" onClick={() => tab({ name: 'home' })}>
            ⌂ {t('home')}
          </button>
        </div>
      )}
      {view.name === 'home' && <Home go={go} recent={recent} lang={lang} onLang={changeLang} />}
      {view.name === 'cat' && <CatPage id={view.id} go={go} />}
      {view.name === 'guide' && (
        <GuidePage
          g={byId.get(view.id)!}
          saved={saved.includes(view.id)}
          onSave={() => toggleSave(view.id)}
          checks={checks[view.id] ?? []}
          onCheck={(i) => toggleCheck(view.id, i)}
          onReset={() => resetCheck(view.id)}
          brief={brief}
          onBrief={toggleBrief}
          go={go}
          toast={setToast}
        />
      )}
      {view.name === 'saved' && <Saved ids={saved} go={go} />}
      {view.name === 'sos' && <Sos toast={setToast} />}
      {view.name === 'about' && <About />}
      {view.name === 'quiz' && <QuizPage key={String(view.friend ?? '')} friend={view.friend} go={go} toast={setToast} />}

      {isTab && (
        <nav className="tabbar">
          <button className={view.name === 'home' ? 'on' : ''} onClick={() => tab({ name: 'home' })}>
            <img className="ti" src={icon('tab-home')} alt="" />{t('home')}
          </button>
          <button className={view.name === 'quiz' ? 'on' : ''} onClick={() => tab({ name: 'quiz' })}>
            <img className="ti" src={icon('tab-quiz')} alt="" />{t('quiz')}
          </button>
          <button className={view.name === 'saved' ? 'on' : ''} onClick={() => tab({ name: 'saved' })}>
            <img className="ti" src={icon('tab-saved')} alt="" />{t('savedTab')}{saved.length > 0 && <em>{saved.length}</em>}
          </button>
          <button className={view.name === 'sos' ? 'on sos' : 'sos'} onClick={() => tab({ name: 'sos' })}>
            <img className="ti" src={icon('tab-sos')} alt="" />{t('sosTab')}
          </button>
        </nav>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Home({ go, recent, lang, onLang }: { go: (v: View) => void; recent: string[]; lang: Lang; onLang: (l: Lang) => void }) {
  const [langOpen, setLangOpen] = useState(false);
  const [sound, setSound] = useState(isSoundOn());
  const [q, setQ] = useState('');
  const results = useMemo(() => searchGuides(q), [q]);

  return (
    <main className="page home">
      <button
        className="sound-btn"
        onClick={() => {
          const v = !sound;
          setSoundOn(v);
          setSound(v);
        }}
        aria-label={sound ? t('soundOff') : t('soundOn')}
      >
        {sound ? '🔊' : '🔇'}
      </button>
      <button className="lang-btn" onClick={() => setLangOpen(true)} aria-label={t('language')}>
        🌐 {LANGS.find((x) => x.id === lang)!.label} <span>▾</span>
      </button>
      {langOpen && (
        <Sheet title={t('language')} onClose={() => setLangOpen(false)}>
          {LANGS.map((x) => (
            <button
              key={x.id}
              className={'sheet-opt' + (x.id === lang ? ' on' : '')}
              onClick={() => {
                setLangOpen(false);
                onLang(x.id);
              }}
            >
              {x.label} {x.id === lang && '✓'}
            </button>
          ))}
        </Sheet>
      )}
      <header className="hero">
        <img className="hero-logo" src={logo} alt="" />
        <div>
          <p className="hero-sub">{t('heroSub')}</p>
          <h1>{t('appName')}</h1>
        </div>
      </header>
      <p className="hero-desc" dangerouslySetInnerHTML={{ __html: t('heroDesc') }} />

      <div className="search">
        <span className="search-ic">🔍</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPh')} />
        {q && (
          <button className="search-x" onClick={() => setQ('')} aria-label="✕">
            ✕
          </button>
        )}
      </div>

      {q ? (
        <section className="sec">
          <h2 className="sec-t">{t('results', { n: results.length })}</h2>
          {results.length === 0 && <p className="empty">{t('noResult')}</p>}
          <div className="list">
            {results.map((g) => (
              <GuideRow key={g.id} g={g} go={go} />
            ))}
          </div>
        </section>
      ) : (
        <>
          <button className="quiz-card" onClick={() => go({ name: 'quiz' })}>
            <span className="qc-ic">⚖️</span>
            <span className="qc-txt">
              <b>{t('quizTitle')}</b>
              <small>{t('quizCard')}</small>
            </span>
            <i>{t('dare')}</i>
          </button>

          <h2 className="sec-t big">{t('whatHappened')}</h2>
          {GROUPS.map((gr) => (
            <section key={gr.id} className="group" style={{ ['--gc' as string]: gr.color }}>
              <div className="group-h">
                <b>{grpName(gr.id, gr.name)}</b>
                <small>{grpDesc(gr.id, gr.desc)}</small>
              </div>
              <div className="cats">
                {gr.cats.map((cid) => {
                  const c = catById.get(cid)!;
                  const n = GUIDES.filter((g) => g.cat === cid).length;
                  return (
                    <button key={cid} className="cat" onClick={() => go({ name: 'cat', id: cid })}>
                      <img className="cat-ic" src={icon(cid)} alt="" />
                      <span className="cat-txt">
                        <b>{catName(c.id, c.name)}</b>
                        <small>{catDesc(c.id, c.desc)}</small>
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
              <h2 className="sec-t">{t('recent')}</h2>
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
            <h2 className="sec-t">{t('popular')}</h2>
            <div className="list">
              {['car-insurer', 'scam-phishing', 'house-before', 'work-minwage', 'family-death'].map((id) => (
                <GuideRow key={id} g={byId.get(id)!} go={go} />
              ))}
            </div>
          </section>

          <Banner />
          <button className="free" onClick={() => call('132')}>
            <span>⚖️</span>
            <div>
              <b>{t('freeT')}</b>
              <small>{t('freeS')}</small>
            </div>
            <i>{t('call')}</i>
          </button>
        </>
      )}

      <Notice go={go} />
    </main>
  );
}

function GuideRow({ g: g0, go }: { g: Guide; go: (v: View) => void }) {
  const g = lg(g0);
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
        <h1>{catName(c.id, c.name)}</h1>
        <p>{t('catCount', { n: list.length })}</p>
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
  onReset,
  brief,
  onBrief,
  go,
  toast,
}: {
  g: Guide;
  saved: boolean;
  onSave: () => void;
  checks: number[];
  onCheck: (i: number) => void;
  onReset: () => void;
  brief: boolean;
  onBrief: (v: boolean) => void;
  go: (v: View) => void;
  toast: (s: string) => void;
}) {
  const g0 = g;
  g = lg(g0);
  const c = catById.get(g.cat)!;
  const done = checks.length;
  const [foreign, setForeign] = useState(false);
  const doShare = async (l?: Lang) => {
    tap();
    const r = await shareGuide(g.id, guideTitleIn(l ?? getLang(), g0), l);
    if (r === 'copied') toast(t('linkCopied'));
  };
  return (
    <main className="page guide">
      <div className="g-cat" style={{ color: c.color }}>
        <img src={icon(c.id)} alt="" />
        {catName(c.id, c.name)}
      </div>
      <h1 className="g-title">{g.title}</h1>
      <p className="g-sum">{g.summary}</p>
      <div className="g-actions">
        <button className={'save-btn' + (saved ? ' on' : '')} onClick={onSave}>
          {saved ? t('isSaved') : t('save')}
        </button>
        <button className="share-btn" onClick={() => doShare()}>
          {t('share')}
        </button>
      </div>
      <button className="foreign-btn" onClick={() => { tap(); setForeign(true); }}>
        {t('shareForeign')}
      </button>
      {foreign && (
        <Sheet title={t('pickLang')} sub={t('pickLangSub')} onClose={() => setForeign(false)}>
          {LANGS.filter((x) => x.id !== getLang()).map((x) => (
            <button
              key={x.id}
              className="sheet-opt"
              onClick={() => {
                setForeign(false);
                void doShare(x.id);
              }}
            >
              {langLabel(x.id)}
              <small>{guideTitleIn(x.id, g0)}</small>
            </button>
          ))}
        </Sheet>
      )}

      <div className="mode" role="tablist">
        <button className={!brief ? 'on' : ''} onClick={() => onBrief(false)}>
          {t('full')}
        </button>
        <button className={brief ? 'on' : ''} onClick={() => onBrief(true)}>
          {t('brief')}
        </button>
      </div>

      <section className="box now">
        <div className="box-h">
          <h2>{t('now')}</h2>
          <span className="prog">
            {done}/{g.now.length}
          </span>
        </div>
        {done === g.now.length ? (
          <p className="hint all">{t('allDone')}</p>
        ) : (
          <p className="hint" dangerouslySetInnerHTML={{ __html: t('hint') }} />
        )}
        <ol className="steps">
          {g.now.map((s, i) => (
            <li key={i} className={checks.includes(i) ? 'done' : ''} onClick={() => onCheck(i)}>
              <span className="num">{checks.includes(i) ? '✓' : i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        {done > 0 && (
          <button className="reset" onClick={onReset}>
            {t('reset')}
          </button>
        )}
      </section>

      <section className="box dont">
        <h2>{t('dont')}</h2>
        <ul>
          {(brief ? g.dont.slice(0, 2) : g.dont).map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </section>

      {g.deadlines && (
        <section className="box deadline">
          <h2>{t('deadlines')}</h2>
          <ul>
            {g.deadlines.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      {!brief && g.docs && (
        <section className="box">
          <h2>{t('docs')}</h2>
          <ul className="chips">
            {g.docs.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      {!brief && g.next && (
        <section className="box">
          <h2>{t('next')}</h2>
          <ul>
            {g.next.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      {!brief && g.tips && (
        <section className="box tip">
          <h2>{t('tips')}</h2>
          <ul>
            {g.tips.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="box help">
        <h2>{t('help')}</h2>
        {g.help.map((h, i) => (
          <HelpRow key={i} h={h} toast={toast} />
        ))}
      </section>

      {brief && (
        <button className="more-full" onClick={() => onBrief(false)}>
          {t('moreFull')}
        </button>
      )}

      <section className="src">
        <h3>{t('sources')}</h3>
        {g.sources.map((s, i) => (
          <button key={i} onClick={() => copy(s.url, toast)}>
            {s.name} <span>{t('copyUrl')}</span>
          </button>
        ))}
        <p>{t('srcNote', { u: t('updated') })}</p>
      </section>

      <Banner />

      <div className="more">
        <h3>{t('otherIn', { c: catName(c.id, c.name) })}</h3>
        <div className="list">
          {GUIDES.filter((x) => x.cat === g.cat && x.id !== g.id).map((x) => (
            <GuideRow key={x.id} g={x} go={go} />
          ))}
          {GUIDES.filter((x) => x.cat === g.cat && x.id !== g.id).length === 0 && (
            <button className="row ghost" onClick={() => go({ name: 'home' })}>
              <span className="row-txt">
                <b>{t('otherCats')}</b>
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
        <b>{helpName(h.name)}</b>
        {h.tel && <small>{h.tel}</small>}
        {!h.tel && h.url && <small>{h.url.replace(/^https?:\/\//, '')}</small>}
      </div>
      {h.tel ? (
        <button className="call" onClick={() => call(h.tel!)}>
          {t('call')}
        </button>
      ) : h.url ? (
        <button className="copy" onClick={() => copy(h.url!, toast)}>
          {t('copyUrl')}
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
        <h1>{t('savedTab')}</h1>
        <p>{t('savedSub')}</p>
      </header>
      {list.length === 0 ? (
        <div className="empty-box">
          <div className="empty-ic">☆</div>
          <b>{t('savedEmpty')}</b>
          <p>{t('savedEmptyP')}</p>
          <button className="primary" onClick={() => go({ name: 'home' })}>
            {t('browse')}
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
        <h1>{t('sosTab')}</h1>
        <p>{t('sosSub')}</p>
      </header>
      <div className="sos-big">
        <button onClick={() => call('112')}>
          <b>112</b>
          <small>{t('police')}</small>
        </button>
        <button onClick={() => call('119')}>
          <b>119</b>
          <small>{t('fire')}</small>
        </button>
      </div>
      {getLang() !== 'ko' && <p className="foreign-note">{t('foreignNote')}</p>}
      <section className="box help">
        <HelpRow h={{ name: '외국인종합안내센터 (다국어)', tel: '1345' }} toast={toast} />
        <HelpRow h={{ name: '관광통역안내 (24시간 다국어)', tel: '1330' }} toast={toast} />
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
        <h1>{t('aboutT')}</h1>
      </header>
      <section className="box">
        <ul>
          <li>{t('about1')}</li>
          <li>{t('about2')}</li>
          <li>{t('about3')}</li>
          <li>{t('about4', { u: t('updated') })}</li>
          <li>{t('about5')}</li>
          {getLang() !== 'ko' && <li>{t('about6')}</li>}
        </ul>
      </section>
      <p className="contact">{t('contact')}: zzebi.studio@gmail.com</p>
    </main>
  );
}

function Notice({ go }: { go: (v: View) => void }) {
  return (
    <button className="notice" onClick={() => go({ name: 'about' })}>
      {t('notice')}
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
      <span className="ad-label">{t('ad')}</span>
      <div ref={ref} className="ad-inner" />
    </div>
  );
}

function QuizPage({ friend, go, toast }: { friend?: number; go: (v: View) => void; toast: (s: string) => void }) {
  const [qs, setQs] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [best, setBest] = useState<number>(() => load(LS_BEST, -1));

  useEffect(() => {
    if (qs.length === 0 || answers.length !== qs.length) return;
    const sc = answers.filter(Boolean).length;
    if (sc > best) {
      setBest(sc);
      save(LS_BEST, sc);
    }
  }, [answers, qs, best]);

  const start = () => {
    tap();
    setQs(pickQuiz(10));
    setIdx(0);
    setPicked(null);
    setAnswers([]);
    window.scrollTo(0, 0);
  };

  // 시작 전
  if (qs.length === 0) {
    return (
      <main className="page quiz">
        <header className="tab-head">
          <h1>{t('quizTitle')}</h1>
          <p>{t('quizSub')}</p>
        </header>
        {friend !== undefined && (
          <div className="dare">
            <b>{t('dareIn')}</b>
            <p dangerouslySetInnerHTML={{ __html: t('dareScore', { n: friend }) }} />
          </div>
        )}
        <div className="quiz-intro">
          <div className="qi-big">⚖️</div>
          <ul>
            <li>{t('qi1')}</li>
            <li>{t('qi2')}</li>
            <li>{t('qi3')}</li>
          </ul>
          {best >= 0 && <p className="best">{t('best', { n: best })}</p>}
          <button className="primary big" onClick={start}>
            {friend !== undefined ? t('acceptDare') : t('startQuiz')}
          </button>
        </div>
        <div className="quiz-ad">
          <Banner />
        </div>
        <Notice go={go} />
      </main>
    );
  }

  // 결과
  if (answers.length === qs.length) {
    const score = answers.filter(Boolean).length;
    const tr = tier(score);
    const wrong = qs.filter((_, i) => !answers[i]);
    return (
      <main className="page quiz">
        <div className="result">
          <div className="r-emoji">{tr.emoji}</div>
          <p className="r-score">
            <b>{score}</b>/10
          </p>
          <h2>{tr.name}</h2>
          <p className="r-msg">{tr.msg}</p>
          {friend !== undefined && (
            <p className="r-vs">
              {score > friend ? t('won', { n: friend }) : score === friend ? t('tie', { n: friend }) : t('lost', { n: friend })}
            </p>
          )}
          <button
            className="primary big"
            onClick={async () => {
              tap();
              const r = await shareQuiz(score);
              if (r === 'copied') toast(t('dareCopied'));
            }}
          >
            {t('checkFriend')}
          </button>
          <button className="ghost-btn" onClick={start}>
            {t('retry')}
          </button>
        </div>

        {wrong.length > 0 && (
          <section className="sec">
            <h2 className="sec-t">{t('wrongTitle')}</h2>
            {wrong.map((q, i) => (
              <div key={i} className="wrong">
                <b>{q.q}</b>
                <p>
                  {t('answer')}: <em>{q.o[q.a]}</em>
                </p>
                <p className="w-e">{q.e}</p>
                {byId.get(q.g) && (
                  <button className="w-link" onClick={() => go({ name: 'guide', id: q.g })}>
                    {t('related')}: {lg(byId.get(q.g)!).title} ›
                  </button>
                )}
              </div>
            ))}
          </section>
        )}
        <Banner />
        <Notice go={go} />
      </main>
    );
  }

  // 문제 풀이
  const q = qs[idx];
  const answered = picked !== null;
  const right = answered && picked === q.a;
  return (
    <main className="page quiz">
      <div className="q-top">
        <span>
          {idx + 1} / {qs.length}
        </span>
        <div className="q-bar">
          <i style={{ width: `${((idx + (answered ? 1 : 0)) / qs.length) * 100}%` }} />
        </div>
      </div>
      <h2 className="q-text">{q.q}</h2>
      <div className="q-opts">
        {q.o.map((o, i) => {
          let cls = 'q-opt';
          if (answered && i === q.a) cls += ' right';
          else if (answered && i === picked) cls += ' wrong';
          return (
            <button
              key={i}
              className={cls}
              disabled={answered}
              onClick={() => {
                tap();
                setPicked(i);
              }}
            >
              {o}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={'q-exp ' + (right ? 'ok' : 'no')}>
          <b>{right ? t('right') : t('wrong')}</b>
          <p>{q.e}</p>
          <button
            className="primary big"
            onClick={() => {
              tap();
              setAnswers([...answers, right]);
              setPicked(null);
              setIdx(idx + 1);
              window.scrollTo(0, 0);
            }}
          >
            {idx + 1 === qs.length ? t('seeResult') : t('nextQ')}
          </button>
        </div>
      )}
      <div className="quiz-ad">
        <Banner />
      </div>
    </main>
  );
}

function Sheet({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {sub && <p className="sheet-sub">{sub}</p>}
        <div className="sheet-list">{children}</div>
        <button className="ghost-btn" onClick={onClose}>
          {t('cancel')}
        </button>
      </div>
    </div>
  );
}
