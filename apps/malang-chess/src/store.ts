import { Storage } from '@apps-in-toss/web-framework';

export type Save = {
  cleared: number; // 깬 가장 높은 레벨
  streak: number; // 오늘의 퍼즐 연속 일수
  lastDaily: string; // 마지막으로 푼 오늘의 퍼즐 날짜 (YYYY-MM-DD)
  sound: boolean;
  playsDate: string; // 오늘의 말랑도 날짜
  playsToday: number; // 오늘 깬 판 수
  totalClears: number; // 지금까지 깬 판 수 (레벨 + 오늘의 퍼즐)
  tutorialDone?: boolean;
  vsWins?: number;
  hints?: number;
  bgm?: boolean;
  haptic?: boolean; // 진동 켜기/끄기 (기본 켜짐)
  powerBest?: number; // 체스 전투력 최고 기록
  powerLast?: number;
  powerDate?: string; // 마지막으로 무료 측정한 날 // 배경음 켜기/끄기 (기본 켜짐) // 보너스 힌트 아이템 개수
};

const KEY = 'malang-chess-save-v1';
export const EMPTY: Save = { cleared: 0, streak: 0, lastDaily: '', sound: true, playsDate: '', playsToday: 0, totalClears: 0 };

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}

/** 저장된 기록을 불러와요. 토스 저장소가 없으면 브라우저 저장소를 써요. */
export async function loadSave(): Promise<Save> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* */
  }
  try {
    const v = await withTimeout(Storage.getItem(KEY), 1200);
    if (v) raw = v;
  } catch {
    /* 토스 밖 환경 */
  }
  if (!raw) return { ...EMPTY };
  try {
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Save>) };
  } catch {
    return { ...EMPTY };
  }
}

export function writeSave(s: Save) {
  const raw = JSON.stringify(s);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* */
  }
  try {
    withTimeout(Storage.setItem(KEY, raw), 1500).catch(() => {});
  } catch {
    /* 토스 밖 환경 */
  }
}
