// 친구에게 도전장 보내기 + 받은 도전장 읽기 + 자랑 카드 저장/공유
import { Environment, File, Share, getOperationalEnvironment } from '@apps-in-toss/web-framework';
import { DAILY, LEVELS, type Puzzle } from './game';

const APP = 'malang-chess';
const WEB = 'https://zzebi-st.github.io/chess/';

function inToss() {
  try {
    getOperationalEnvironment();
    return true;
  } catch {
    return false;
  }
}

/** 도전장 코드: L23 = 레벨 23, D<번호> = 오늘의 퍼즐 */
export type Challenge = { code: string; puzzle?: Puzzle; lv?: number; label: string; power?: number };

export function codeFor(puzzle: Puzzle, lv?: number): string {
  if (lv) return `L${lv}`;
  const i = DAILY.findIndex((d) => d.id === puzzle.id);
  return i >= 0 ? `D${i}` : `L1`;
}

export function parseChallenge(code: string | null | undefined): Challenge | null {
  if (!code) return null;
  const pm = /^P(\d{3,4})$/.exec(code.trim());
  if (pm) return { code, power: Number(pm[1]), label: '전투력 대결' };
  const m = /^([LD])(\d{1,4})$/.exec(code.trim());
  if (!m) return null;
  const n = Number(m[2]);
  if (m[1] === 'L' && n >= 1 && n <= LEVELS.length) return { code, puzzle: LEVELS[n - 1], lv: n, label: `레벨 ${n}` };
  if (m[1] === 'D' && n >= 0 && n < DAILY.length) return { code, puzzle: DAILY[n], label: '오늘의 퍼즐' };
  return null;
}

/** 앱을 연 주소에서 도전장 코드 꺼내기 (토스: 딥링크, 웹: ?c=) */
export function readIncomingChallenge(): Challenge | null {
  const urls: string[] = [];
  try {
    if (inToss()) urls.push(Environment.initialURL);
  } catch {
    /* 무시 */
  }
  urls.push(location.href);
  for (const u of urls) {
    const m = /[?&]c=([LDP]\d{1,4})/.exec(u || '');
    if (m) return parseChallenge(m[1]);
  }
  return null;
}

/** 전투력 대결 신청 */
export function sendPowerDare(power: number) {
  return sendCode(`P${power}`, `⚔️ 내 체스 전투력은 ${power.toLocaleString()}!\n말랑말랑 두뇌 체스에서 너도 재 보고 나 이겨 봐 😎`);
}

/** 도전장 보내기: 토스 공유 시트, 웹은 공유/복사 */
export function sendChallenge(code: string, label: string) {
  return sendCode(code, `🧠 말랑말랑 두뇌 체스 도전장 도착!\n나는 ${label} 퍼즐 깼는데, 너도 풀 수 있어? 😏`);
}

async function sendCode(code: string, msg: string): Promise<'sent' | 'copied' | 'fail'> {
  try {
    if (inToss()) {
      let link = '';
      try {
        link = await Share.createLink({ path: `intoss://${APP}?c=${code}` });
      } catch {
        link = '';
      }
      await Share.sendMessage({ message: link ? `${msg}\n👉 ${link}` : `${msg}\n토스에서 '말랑말랑 두뇌 체스'를 찾아봐!` });
      return 'sent';
    }
    const url = `${WEB}?c=${code}`;
    if (navigator.share) {
      await navigator.share({ title: '말랑말랑 두뇌 체스 도전장', text: msg, url });
      return 'sent';
    }
    await navigator.clipboard.writeText(`${msg}\n👉 ${url}`);
    return 'copied';
  } catch {
    return 'fail';
  }
}

/** 자랑 카드 저장 (토스: 사진 저장, 웹: 공유 시트 또는 내려받기) */
export async function saveCard(dataUrl: string): Promise<'saved' | 'shared' | 'downloaded' | 'fail'> {
  const name = `malang-chess-${Date.now()}.png`;
  try {
    if (inToss() && File.saveBase64.isSupported()) {
      await File.saveBase64({ data: dataUrl.split(',')[1], fileName: name, mimeType: 'image/png' });
      return 'saved';
    }
    const blob = await (await fetch(dataUrl)).blob();
    const file = new window.File([blob], name, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: '말랑말랑 두뇌 체스' });
      return 'shared';
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = name;
    a.click();
    return 'downloaded';
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'shared';
    return 'fail';
  }
}
