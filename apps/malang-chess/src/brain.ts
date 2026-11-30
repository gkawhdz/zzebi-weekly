// 뇌 캐릭터 '말랑이'를 도트로 그려요. 그림 파일 없이 코드로 그려서 앱이 가벼워요.
export type Mood = 'sleepy' | 'normal' | 'happy';

const W = 44;
const H = 44;

const C = {
  outline: '#7a2f4b',
  body: '#ffb3c7',
  shade: '#f28fac',
  wrinkle: '#e57a9a',
  light: '#ffe0ea',
  eye: '#3a1f2b',
  blush: '#ff7f9c',
  mouth: '#7a2f4b',
  leaf: '#5cbf7a',
  leafDark: '#2f8a5b',
  gold: '#ffcc33',
  goldDark: '#c98a00',
  bulb: '#fff27a',
  white: '#ffffff',
};

// 단계별 몸 크기 (가로 반지름, 세로 반지름)
const SIZE: [number, number][] = [
  [9, 7.5],
  [11.5, 9],
  [13.5, 10.5],
  [15, 11.5],
  [16.5, 12.5],
];

const cache = new Map<string, string>();

export function brainURL(stage: number, mood: Mood, scale = 5): string {
  const key = `${stage}-${mood}-${scale}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const st = Math.max(0, Math.min(4, stage));
  const [rx, ry] = SIZE[st];
  const cx = W / 2;
  const cy = H - ry - 7;
  const grid: (string | null)[][] = Array.from({ length: H }, () => Array(W).fill(null));
  const inside = (x: number, y: number) => {
    const dx = (x + 0.5 - cx) / rx;
    const dy = (y + 0.5 - cy) / ry;
    const ang = Math.atan2(dy, dx);
    // 위쪽은 울퉁불퉁한 뇌 주름 모양
    const bump = dy < 0.2 ? 0.07 * Math.abs(Math.sin(ang * 5)) : 0;
    return dx * dx + dy * dy <= 1 + bump;
  };

  // 몸통
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!inside(x, y)) continue;
      const dy = (y + 0.5 - cy) / ry;
      const dx = (x + 0.5 - cx) / rx;
      let col = C.body;
      if (dy > 0.55 || dx > 0.75) col = C.shade;
      if (dx < -0.25 && dx > -0.7 && dy < -0.35 && dy > -0.85) col = C.light;
      // 가운데 홈
      if (Math.abs(x + 0.5 - cx) < 0.6 && dy < -0.15) col = C.wrinkle;
      grid[y][x] = col;
    }
  }

  // 주름: 단계가 오를수록 곡선이 늘어나요
  const CURVES: [number, number][][] = [
    [[-0.78, -0.15], [-0.6, -0.42], [-0.42, -0.3], [-0.3, -0.58]],
    [[0.78, -0.15], [0.6, -0.42], [0.42, -0.3], [0.3, -0.58]],
    [[-0.62, 0.02], [-0.48, -0.14], [-0.3, -0.06]],
    [[0.62, 0.02], [0.48, -0.14], [0.3, -0.06]],
    [[-0.42, -0.82], [-0.2, -0.7], [-0.12, -0.45]],
    [[0.42, -0.82], [0.2, -0.7], [0.12, -0.45]],
    [[-0.88, -0.38], [-0.75, -0.62], [-0.58, -0.7]],
    [[0.88, -0.38], [0.75, -0.62], [0.58, -0.7]],
  ];
  const nCurves = [0, 2, 4, 6, 8][st];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      if (grid[y]?.[x] && inside(x, y)) grid[y][x] = C.wrinkle;
    }
  };
  for (const curve of CURVES.slice(0, nCurves)) {
    for (let i = 0; i < curve.length - 1; i++) {
      const [u0, v0] = curve[i];
      const [u1, v1] = curve[i + 1];
      line(cx - 0.5 + u0 * rx, cy - 0.5 + v0 * ry, cx - 0.5 + u1 * rx, cy - 0.5 + v1 * ry);
    }
  }

  // 얼굴
  const ey = Math.round(cy + ry * 0.2);
  const ex = Math.max(3, Math.round(rx * 0.42));
  const eyes = [Math.round(cx) - ex - 1, Math.round(cx) + ex - 1];
  const put = (x: number, y: number, c: string) => {
    if (y >= 0 && y < H && x >= 0 && x < W) grid[y][x] = c;
  };
  for (const x0 of eyes) {
    if (mood === 'sleepy') {
      put(x0, ey + 1, C.eye);
      put(x0 + 1, ey + 1, C.eye);
    } else if (mood === 'happy') {
      put(x0, ey + 1, C.eye);
      put(x0 + 1, ey, C.eye);
      put(x0 + 2, ey + 1, C.eye);
    } else {
      put(x0, ey, C.eye);
      put(x0 + 1, ey, C.eye);
      put(x0, ey + 1, C.eye);
      put(x0 + 1, ey + 1, C.eye);
      put(x0, ey, C.white);
    }
    // 볼터치
    put(x0 - 1 + (x0 < cx ? -1 : 2), ey + 2, C.blush);
    put(x0 + (x0 < cx ? -1 : 2), ey + 2, C.blush);
  }
  // 입
  const my = ey + 3;
  const mx = Math.round(cx) - 1;
  if (mood === 'sleepy') {
    put(mx, my, C.mouth);
  } else if (mood === 'happy') {
    put(mx - 1, my, C.mouth);
    put(mx, my + 1, C.mouth);
    put(mx + 1, my + 1, C.mouth);
    put(mx + 2, my, C.mouth);
  } else {
    put(mx - 1, my, C.mouth);
    put(mx, my + 1, C.mouth);
    put(mx + 1, my, C.mouth);
    put(mx + 2, my + 1, C.mouth);
    put(mx + 3, my, C.mouth);
  }

  // 단계별 장식
  const top = Math.round(cy - ry - 1);
  if (st === 0) {
    // 새싹
    for (let i = 0; i < 4; i++) put(Math.round(cx), top - i, C.leafDark);
    [
      [-1, -3], [-2, -3], [-3, -4], [-2, -4], [-1, -4],
      [1, -4], [2, -4], [3, -5], [2, -5], [1, -5],
    ].forEach(([dx, dy]) => put(Math.round(cx) + dx, top + dy, C.leaf));
  }
  if (st >= 2) {
    // 팔다리
    const by = Math.round(cy + ry);
    for (const dx of [-4, 3]) {
      put(Math.round(cx) + dx, by, C.outline);
      put(Math.round(cx) + dx + 1, by, C.outline);
      put(Math.round(cx) + dx, by + 1, C.outline);
      put(Math.round(cx) + dx + 1, by + 1, C.outline);
    }
    const ay = Math.round(cy + ry * 0.35);
    put(Math.round(cx - rx) - 1, ay, C.shade);
    put(Math.round(cx - rx) - 2, ay - 1, C.shade);
    put(Math.round(cx + rx), ay, C.shade);
    put(Math.round(cx + rx) + 1, ay - 1, C.shade);
  }
  if (st === 3) {
    // 전구 (머리 위에 불이 켜져요)
    const bx = Math.round(cx);
    const by = top - 6;
    for (let y = -3; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 9) put(bx + x, by + y, C.bulb);
    put(bx - 1, by - 2, C.white);
    put(bx - 2, by - 1, C.white);
    for (let x = -1; x <= 1; x++) {
      put(bx + x, by + 3, C.goldDark);
      put(bx + x, by + 4, C.gold);
    }
    for (const [dx, dy] of [[-5, -3], [5, -3], [-6, 0], [6, 0], [0, -5]]) put(bx + dx, by + dy, C.gold);
  }
  if (st === 4) {
    // 왕관
    const x0 = Math.round(cx) - 5;
    const y0 = top - 1;
    for (let x = 0; x < 10; x++) {
      put(x0 + x, y0, C.goldDark);
      put(x0 + x, y0 - 1, C.gold);
    }
    for (const x of [0, 3, 6, 9]) {
      put(x0 + x, y0 - 2, C.gold);
      put(x0 + x, y0 - 3, C.gold);
    }
    put(x0 + 4, y0 - 1, '#ff5c7a');
    put(x0 + 5, y0 - 1, '#5cc8ff');
  }

  // 테두리
  const out: (string | null)[][] = grid.map((r) => r.slice());
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (grid[y][x]) continue;
      const n = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => {
        const v = grid[y + dy]?.[x + dx];
        return v && v !== C.outline && inside(x + dx, y + dy);
      });
      if (n) out[y][x] = C.outline;
    }
  }

  const cv = document.createElement('canvas');
  cv.width = W * scale;
  cv.height = H * scale;
  const g = cv.getContext('2d');
  if (!g) return '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = out[y][x];
      if (!c) continue;
      g.fillStyle = c;
      g.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  const url = cv.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
