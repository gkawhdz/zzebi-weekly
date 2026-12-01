// 모든 버튼·메뉴를 누를 때 '딸깍' 소리 + 가벼운 진동
import { generateHapticFeedback } from '@apps-in-toss/web-framework';

const LS_SOUND = 'lawsos.sound';
let ctx: AudioContext | null = null;
let soundOn = true;
try {
  soundOn = localStorage.getItem(LS_SOUND) !== '0';
} catch {
  /* 무시 */
}

export const isSoundOn = () => soundOn;
export function setSoundOn(v: boolean) {
  soundOn = v;
  try {
    localStorage.setItem(LS_SOUND, v ? '1' : '0');
  } catch {
    /* 무시 */
  }
}

function haptic() {
  try {
    void generateHapticFeedback({ type: 'tickWeak' }).catch(() => {});
  } catch {
    /* 토스 밖 */
  }
}

/** 파일 없이 만드는 짧은 '딸깍' 소리 */
function click() {
  if (!soundOn) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    // 1) 짧은 고음 '딱'
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1800, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.03);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.05);
    // 2) 아주 짧은 잡음 '칵'
    const len = Math.floor(ctx.sampleRate * 0.02);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const n = ctx.createBufferSource();
    n.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2500;
    const ng = ctx.createGain();
    ng.gain.value = 0.18;
    n.connect(hp).connect(ng).connect(ctx.destination);
    n.start(t);
  } catch {
    /* 소리 실패는 무시 */
  }
}

export function feedback() {
  haptic();
  click();
}

const SEL = 'button, a, [role="button"], [role="tab"], label, select, summary, .row, .cat, .tile';

/** 앱 전체에 한 번만 걸어두면 모든 버튼·메뉴에 적용돼요 */
export function installFeedback() {
  let last = 0;
  document.addEventListener(
    'pointerdown',
    (e) => {
      const el = (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null;
      if (!el || (el as HTMLButtonElement).disabled) return;
      const now = Date.now();
      if (now - last < 60) return;
      last = now;
      feedback();
    },
    { capture: true, passive: true },
  );
}
