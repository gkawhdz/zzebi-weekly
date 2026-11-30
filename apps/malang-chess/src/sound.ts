// 배경음(메뉴) + 효과음(말 두기, 메뉴 누르기)
import { haptic } from './haptic';
import bgmUrl from './sounds/bgm.mp3';
import moveUrl from './sounds/move.mp3';
import popUrl from './sounds/pop.mp3';
import crashUrl from './sounds/crash.mp3';
import checkUrl from './sounds/v_check.mp3';
import mateUrl from './sounds/v_mate.mp3';
import loseUrl from './sounds/v_lose.mp3';
import chimeUrl from './sounds/chime.mp3';

let bgm: HTMLAudioElement | null = null;
let bgmOn = true; // 저장된 설정
let wantBgm = false; // 지금 화면이 배경음을 트는 화면인지
let paused = false; // 광고 중 / 앱이 뒤로 갔을 때
let unlocked = false;

let ctx: AudioContext | null = null;
const buffers: Record<string, AudioBuffer> = {};
const fallback: Record<string, string> = { move: moveUrl, pop: popUrl, crash: crashUrl, check: checkUrl, mate: mateUrl, lose: loseUrl, chime: chimeUrl };

function getCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  return ctx;
}

async function load(name: string, url: string) {
  const c = getCtx();
  if (!c) return;
  try {
    const res = await fetch(url);
    const arr = await res.arrayBuffer();
    buffers[name] = await new Promise<AudioBuffer>((ok, bad) => c.decodeAudioData(arr, ok, bad));
  } catch {
    /* 못 불러오면 <audio>로 대신 재생 */
  }
}

function sync() {
  if (!bgm) return;
  const play = bgmOn && wantBgm && !paused && unlocked;
  if (play && bgm.paused) bgm.play().catch(() => {});
  if (!play && !bgm.paused) bgm.pause();
}

export function initSound(on: boolean) {
  bgmOn = on;
  if (!bgm) {
    bgm = new Audio(bgmUrl);
    bgm.loop = true;
    bgm.volume = 0.35;
    bgm.preload = 'auto';
  }
  // 브라우저는 사용자가 한 번 눌러야 소리를 낼 수 있어요
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    const c = getCtx();
    c?.resume().catch(() => {});
    load('move', moveUrl);
    load('pop', popUrl);
    load('crash', crashUrl);
    load('check', checkUrl);
    load('mate', mateUrl);
    load('lose', loseUrl);
    load('chime', chimeUrl);
    sync();
  };
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  // 원스토어 앱이 게임을 멈추라고 할 때(광고·백그라운드)
  window.addEventListener('one-pause', () => {
    paused = true;
    sync();
  });
  window.addEventListener('one-resume', () => {
    paused = false;
    sync();
  });
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    sync();
  });
}

export function setBgmOn(on: boolean) {
  bgmOn = on;
  sync();
}

export function setBgmScene(menu: boolean) {
  wantBgm = menu;
  sync();
}

/** 광고 보는 동안 소리 멈추기 */
export function pauseForAd(p: boolean) {
  paused = p;
  sync();
}

export type SfxName = 'move' | 'pop' | 'crash' | 'check' | 'mate' | 'lose' | 'chime';
export function sfx(name: SfxName, vol = 0.8, rate = 1) {
  if (paused) return;
  const c = getCtx();
  const buf = buffers[name];
  if (c && buf) {
    const src = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = vol;
    src.buffer = buf;
    src.playbackRate.value = rate;
    src.connect(g).connect(c.destination);
    src.start();
    return;
  }
  try {
    const a = new Audio(fallback[name]);
    a.volume = vol;
    a.playbackRate = rate;
    a.play().catch(() => {});
  } catch {
    /* 소리 없이 진행 */
  }
}

/** 보드 위 말이 칸을 옮기면 '딸깍' 소리 (말 목록이 바뀔 때 비교) */
export function moveSoundCheck(prev: Map<number, string> | null, pieces: { id: number; sq: string }[]) {
  const now = new Map(pieces.map((x) => [x.id, x.sq]));
  if (prev) {
    for (const [id, sq] of now) {
      const old = prev.get(id);
      if (old && old !== sq) {
        sfx('move');
        haptic('tickWeak');
        break;
      }
    }
  }
  return now;
}

/** 수를 둔 뒤: 체크메이트면 "체크메이트!", 체크면 "체크!" */
export function announce(c: { inCheck(): boolean; isCheckmate(): boolean }, delay = 220) {
  if (c.isCheckmate())
    setTimeout(() => {
      sfx('mate', 1);
      haptic('success');
    }, delay);
  else if (c.inCheck())
    setTimeout(() => {
      sfx('check', 1);
      haptic('tickMedium');
    }, delay);
}
