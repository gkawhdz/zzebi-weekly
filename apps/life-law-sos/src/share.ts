// 친구에게 보내기: 토스 공유(딥링크) / 웹은 공유·복사
import { Environment, Share, getOperationalEnvironment } from '@apps-in-toss/web-framework';
import { getLang, type Lang } from './i18n';

const APP = 'life-law-sos';
const WEB = 'https://zzebi-st.github.io/lawsos/';

function inToss() {
  try {
    getOperationalEnvironment();
    return true;
  } catch {
    return false;
  }
}

export type Incoming = { guide?: string; quiz?: number };

/** 앱을 연 주소에서 공유 정보 꺼내기 (?g=상황, ?q=친구 점수) */
export function readIncoming(): Incoming {
  const urls: string[] = [];
  try {
    if (inToss()) urls.push(Environment.initialURL);
  } catch {
    /* 무시 */
  }
  urls.push(location.href);
  for (const u of urls) {
    const g = /[?&]g=([a-z0-9-]{2,40})/.exec(u || '');
    if (g) return { guide: g[1] };
    const q = /[?&]q=(\d{1,2})/.exec(u || '');
    if (q) return { quiz: Math.min(10, Number(q[1])) };
  }
  return {};
}

export type ShareResult = 'sent' | 'copied' | 'fail';

async function send(param: string, msg: string, title: string, none: string): Promise<ShareResult> {
  try {
    if (inToss()) {
      let link = '';
      try {
        link = await Share.createLink({ path: `intoss://${APP}?${param}` });
      } catch {
        link = '';
      }
      await Share.sendMessage({ message: link ? `${msg}\n👉 ${link}` : `${msg}\n${none}` });
      return 'sent';
    }
    const url = `${WEB}?${param}`;
    if (navigator.share) {
      await navigator.share({ title, text: msg, url });
      return 'sent';
    }
    await copyText(`${msg}\n${url}`);
    return 'copied';
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'fail';
    try {
      await copyText(`${msg}\n${WEB}?${param}`);
      return 'copied';
    } catch {
      return 'fail';
    }
  }
}

async function copyText(t: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(t);
    return;
  }
  const el = document.createElement('textarea');
  el.value = t;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  const ok = document.execCommand('copy');
  el.remove();
  if (!ok) throw new Error('copy');
}

const MSG: Record<Lang, { guide: (t: string) => string; quiz: (n: number) => string; none: string; title: string }> = {
  ko: {
    guide: (t) => `🆘 [생활법 SOS] ${t}\n급할 때 할 일, 하면 안 되는 것, 기한까지 정리돼 있어요.`,
    quiz: (n) => `⚖️ 생활법 상식 퀴즈에서 나는 10문제 중 ${n}개 맞혔어!\n너는 몇 개 알아? 모르면 당하는 것들이야 😏`,
    none: "토스에서 '생활법 SOS'를 검색해 보세요!",
    title: '생활법 SOS',
  },
  en: {
    guide: (t) => `🆘 [Life Law SOS] ${t}\nWhat to do now, what not to do, and deadlines — for life in Korea.`,
    quiz: (n) => `⚖️ I got ${n}/10 on the Korean Everyday Law Quiz!\nHow many can you get? 😏`,
    none: "Search 'Life Law SOS' (생활법 SOS) in Toss!",
    title: 'Life Law SOS',
  },
  zh: {
    guide: (t) => `🆘 [生活法律 SOS] ${t}\n在韩国遇到麻烦时，现在该做什么、不能做什么、期限都整理好了。`,
    quiz: (n) => `⚖️ 韩国生活法律常识测验，我10道题答对了${n}道！\n你能答对几道？😏`,
    none: '在 Toss 搜索“생활법 SOS”试试！',
    title: '生活法律 SOS',
  },
  ja: {
    guide: (t) => `🆘【生活法 SOS】${t}\n韓国で困ったとき、今やること・してはいけないこと・期限をまとめています。`,
    quiz: (n) => `⚖️ 韓国の生活法クイズで10問中${n}問正解したよ！\nあなたは何問わかる？😏`,
    none: 'Tossで「생활법 SOS」を検索してみてください！',
    title: '生活法 SOS',
  },
};

export function shareGuide(id: string, title: string, lang: Lang = getLang()) {
  const l = lang === 'ko' ? '' : `&l=${lang}`;
  return send(`g=${id}${l}`, MSG[lang].guide(title), MSG[lang].title, MSG[lang].none);
}

export function shareQuiz(score: number) {
  const lang = getLang();
  const l = lang === 'ko' ? '' : `&l=${lang}`;
  return send(`q=${score}${l}`, MSG[lang].quiz(score), MSG[lang].title, MSG[lang].none);
}
