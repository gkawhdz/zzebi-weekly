// 체스 전투력 측정: 맞히면 더 어려운 문제, 틀리면 쉬운 문제 (퍼즐 레이팅 기반 추정)
import { DAILY, LEVELS, type Puzzle } from './game';

export const POOL: Puzzle[] = [...LEVELS, ...DAILY];
export const QUESTIONS = 10;
export const TIME_LIMIT = 60; // 한 문제 제한 시간 (초)
const START = 1200;
const K = [400, 320, 260, 220, 180, 150, 130, 110, 100, 90];

export type Tier = { key: number; name: string; min: number; color: string };
export const TIERS: Tier[] = [
  { key: 0, name: '브론즈', min: 0, color: '#c07a45' },
  { key: 1, name: '실버', min: 800, color: '#8fa3b8' },
  { key: 2, name: '골드', min: 1100, color: '#e0a92a' },
  { key: 3, name: '플래티넘', min: 1400, color: '#2fb3a3' },
  { key: 4, name: '다이아', min: 1700, color: '#3b8cff' },
  { key: 5, name: '마스터', min: 2000, color: '#9b4fe0' },
  { key: 6, name: '그랜드마스터', min: 2300, color: '#e0352b' },
];
export function tierFor(power: number): Tier {
  let t = TIERS[0];
  for (const x of TIERS) if (power >= x.min) t = x;
  return t;
}

export type PowerState = { est: number; n: number; correct: number; used: Set<string> };
export function newState(): PowerState {
  return { est: START, n: 0, correct: 0, used: new Set() };
}

/** 지금 실력에 가장 가까운 문제 중 하나 */
export function pickNext(st: PowerState): Puzzle {
  const cand = POOL.filter((p) => !st.used.has(p.id))
    .map((p) => ({ p, d: Math.abs(p.rating - st.est) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 6);
  const pick = cand[Math.floor(Math.random() * cand.length)].p;
  st.used.add(pick.id);
  return pick;
}

export function grade(st: PowerState, puzzle: Puzzle, solved: boolean): PowerState {
  const e = 1 / (1 + Math.pow(10, (puzzle.rating - st.est) / 400));
  const k = K[Math.min(st.n, K.length - 1)];
  const est = Math.max(400, Math.min(2800, st.est + k * ((solved ? 1 : 0) - e)));
  return { est, n: st.n + 1, correct: st.correct + (solved ? 1 : 0), used: st.used };
}

export function finalPower(st: PowerState) {
  return Math.round(st.est);
}
