// 말랑말랑 도트 말 (16x16). 코드로 그려서 앱 용량을 거의 안 써요.
// o: 테두리, b: 몸통, h: 하이라이트, s: 그림자, e: 눈, c: 볼터치
export type PieceKind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Side = 'w' | 'b';

export const MAPS: Record<PieceKind, string[]> = {
  p: [
    '................',
    '................',
    '................',
    '......oooo......',
    '.....ohhbbo.....',
    '.....ohbbbo.....',
    '.....oebbeo.....',
    '.....ocbbco.....',
    '......obbo......',
    '.....obbbbo.....',
    '......obbo......',
    '.....obbbbo.....',
    '....obbbbbso....',
    '...obbbbbbbso...',
    '...oooooooooo...',
    '................',
  ],
  n: [
    '................',
    '.......oo.......',
    '......ohbo......',
    '.....ohbbboo....',
    '....ohbbbbbbo...',
    '...ohbebbbbbbo..',
    '...obbbbbbbbbo..',
    '..obbbbbcboobo..',
    '..ooooobbbo.oo..',
    '......obbbo.....',
    '.....obbbbo.....',
    '.....obbbbso....',
    '....obbbbbbso...',
    '...obbbbbbbbso..',
    '...oooooooooooo.',
    '................',
  ],
  b: [
    '................',
    '.......oo.......',
    '......ohho......',
    '.....ohbbbo.....',
    '....ohbbobbo....',
    '....obbobbbo....',
    '....oebbbbeo....',
    '....ocbbbbco....',
    '.....obbbbo.....',
    '......obbo......',
    '.....obbbbo.....',
    '.....obbbbso....',
    '....obbbbbbso...',
    '...obbbbbbbbso..',
    '...oooooooooooo.',
    '................',
  ],
  r: [
    '................',
    '................',
    '...oo.oooo.oo...',
    '...ohoohhoobo...',
    '...ohbbbbbbbo...',
    '...oooooooooo...',
    '....ohbbbbbo....',
    '....oebbbbeo....',
    '....ocbbbbco....',
    '....obbbbbbo....',
    '....obbbbbso....',
    '...obbbbbbbso...',
    '...obbbbbbbso...',
    '..obbbbbbbbbso..',
    '..oooooooooooo..',
    '................',
  ],
  q: [
    '................',
    '..o....oo....o..',
    '.oho..ohho..oho.',
    '..oo..ohbo..oo..',
    '..obo.obbo.obo..',
    '..obboobbooobo..',
    '...obbbbbbbbo...',
    '...obebbbbebo...',
    '...ocbbbbbbco...',
    '....obbbbbbo....',
    '.....obbbbo.....',
    '.....obbbbso....',
    '....obbbbbbso...',
    '...obbbbbbbbso..',
    '...oooooooooooo.',
    '................',
  ],
  k: [
    '.......oo.......',
    '......ohho......',
    '.....oohhoo.....',
    '......ohbo......',
    '...oooobboooo...',
    '..ohbbbbbbbbbo..',
    '..obebbbbbbebo..',
    '..ocbbbbbbbbco..',
    '...obbbbbbbbo...',
    '....obbbbbbo....',
    '.....obbbbo.....',
    '.....obbbbso....',
    '....obbbbbbso...',
    '...obbbbbbbbso..',
    '...oooooooooooo.',
    '................',
  ],
};

const PALETTE: Record<Side, Record<string, string>> = {
  w: { o: '#6b4a3a', b: '#fff6e6', h: '#ffffff', s: '#f0d9b8', e: '#3a2a22', c: '#ffb3b3' },
  b: { o: '#1f2340', b: '#4a5390', h: '#7d86c9', s: '#353d74', e: '#ffffff', c: '#ff8fa8' },
};

const cache = new Map<string, string>();

/** 말 그림을 PNG 데이터 주소로 만들어요. 같은 말은 한 번만 그려요. */
export function spriteURL(kind: PieceKind, side: Side, scale = 4): string {
  const key = `${kind}${side}${scale}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const map = MAPS[kind];
  const pal = PALETTE[side];
  const c = document.createElement('canvas');
  c.width = 16 * scale;
  c.height = 16 * scale;
  const g = c.getContext('2d');
  if (!g) return '';
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = map[y][x];
      if (ch === '.' || !ch) continue;
      g.fillStyle = pal[ch] ?? pal.b;
      g.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
