// 인스타 자랑 카드 (1080x1350, 4:5) — 클리어한 판 모양 + 말랑이 + 기록을 그림으로 만들어요
import { Chess, type Puzzle, titleFor, TITLES } from './game';
import art, { BRAINS } from './art';
import { spriteURL, type PieceKind, type Side } from './sprites';

const W = 1080;
const H = 1350;

function img(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = bad;
    i.src = src;
  });
}

function outlined(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string, stroke: string, lw: number) {
  g.font = `900 ${size}px Galmuri11, sans-serif`;
  g.lineJoin = 'round';
  g.lineWidth = lw;
  g.strokeStyle = stroke;
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export async function makeBragCard(opts: { puzzle: Puzzle; headline: string; cleared: number; totalClears: number; streak: number }): Promise<string> {
  try {
    await Promise.all([document.fonts.load('900 40px Galmuri11'), document.fonts.load('400 40px Galmuri11')]);
  } catch {
    /* 기본 글꼴로 그려요 */
  }
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // 배경
  const bg = await img(art.bg);
  const sc = Math.max(W / bg.width, H / bg.height);
  g.drawImage(bg, (W - bg.width * sc) / 2, (H - bg.height * sc) / 2, bg.width * sc, bg.height * sc);
  const vg = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900);
  vg.addColorStop(0, 'rgba(255,240,230,.15)');
  vg.addColorStop(1, 'rgba(70,35,20,.55)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);

  // 로고
  const logo = await img(art.logo);
  const lw = 440;
  const lh = (logo.height / logo.width) * lw;
  g.drawImage(logo, (W - lw) / 2, 18, lw, lh);

  // 제목
  const ty = 18 + lh + 44;
  outlined(g, opts.headline, W / 2, ty, 72, '#fff', '#5b2e16', 16);

  // 체스판 (끝난 장면)
  const c = new Chess(opts.puzzle.fen);
  for (const u of opts.puzzle.moves.split(' ')) {
    try {
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    } catch {
      break;
    }
  }
  const me: Side = new Chess(opts.puzzle.fen).turn() === 'w' ? 'b' : 'w';
  const bs = 600;
  const bx = (W - bs) / 2;
  const by = ty + 64;
  const sq = bs / 8;
  g.save();
  g.shadowColor = 'rgba(60,25,10,.55)';
  g.shadowBlur = 30;
  g.shadowOffsetY = 14;
  roundRect(g, bx - 22, by - 22, bs + 44, bs + 44, 26);
  g.fillStyle = '#8a5a35';
  g.fill();
  g.restore();
  roundRect(g, bx - 22, by - 22, bs + 44, bs + 44, 26);
  g.lineWidth = 6;
  g.strokeStyle = '#5b3a26';
  g.stroke();
  const last = opts.puzzle.moves.split(' ').pop() || '';
  const pieces: Promise<void>[] = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const file = me === 'w' ? f : 7 - f;
      const rank = me === 'w' ? 7 - r : r;
      const name = `${'abcdefgh'[file]}${rank + 1}`;
      g.fillStyle = (file + rank) % 2 ? '#f6e4c6' : '#c99e6e';
      g.fillRect(bx + f * sq, by + r * sq, sq, sq);
      if (last.slice(0, 2) === name || last.slice(2, 4) === name) {
        g.fillStyle = 'rgba(255,214,90,.55)';
        g.fillRect(bx + f * sq, by + r * sq, sq, sq);
      }
      const p = c.get(name as never) as { type: PieceKind; color: Side } | undefined;
      if (p)
        pieces.push(
          img(spriteURL(p.type, p.color)).then((im) => {
            g.drawImage(im, bx + f * sq - sq * 0.04, by + r * sq - sq * 0.08, sq * 1.08, sq * 1.08);
          }),
        );
    }
  await Promise.all(pieces);
  // 체크메이트 왕관 도장
  if (c.isCheckmate()) {
    g.save();
    g.translate(bx + 110, by + bs + 26);
    g.rotate(-0.08);
    roundRect(g, -124, -32, 248, 64, 16);
    g.fillStyle = '#e0352b';
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = '#fff';
    g.stroke();
    outlined(g, '체크메이트!', 0, 2, 36, '#fff', '#7a1410', 7);
    g.restore();
  }

  // 말랑이 + 기록
  const t = titleFor(opts.cleared);
  const stage = TITLES.indexOf(t);
  const brain = await img(BRAINS[stage]);
  const iy = by + bs + 48;
  roundRect(g, 70, iy, W - 140, 190, 34);
  g.fillStyle = 'rgba(255,250,240,.94)';
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = '#b07a4a';
  g.stroke();
  const bh = 170;
  const bw = (brain.width / brain.height) * bh;
  g.drawImage(brain, 100, iy + 10, bw, bh);
  g.textAlign = 'left';
  outlined(g, `${t.icon} ${t.name}`, 120 + bw, iy + 62, 52, t.color, '#fff', 10);
  g.font = '700 34px Galmuri11, sans-serif';
  g.fillStyle = '#5b3a26';
  g.fillText(`지금까지 ${opts.totalClears}판 클리어`, 124 + bw, iy + 120);
  g.fillText(opts.streak > 0 ? `오늘의 퍼즐 🔥 ${opts.streak}일 연속` : '머리가 말랑말랑해지는 중', 124 + bw, iy + 162);

  // 바닥 안내
  g.textAlign = 'center';
  const fy = H - 62;
  roundRect(g, 150, fy - 36, W - 300, 72, 36);
  g.fillStyle = '#5b3a26';
  g.fill();
  g.font = '700 32px Galmuri11, sans-serif';
  g.fillStyle = '#fff4d6';
  g.fillText("토스에서 '말랑말랑 두뇌 체스' 검색!", W / 2, fy + 2);
  return cv.toDataURL('image/png');
}
