// Higgsfield로 그린 게임 캐릭터풍 체스 말 (흰 12종: 상아·금, 검: 흑요석·은)
import wk from './art/pc/wk.webp';
import wq from './art/pc/wq.webp';
import wr from './art/pc/wr.webp';
import wb from './art/pc/wb.webp';
import wn from './art/pc/wn.webp';
import wp from './art/pc/wp.webp';
import bk from './art/pc/bk.webp';
import bq from './art/pc/bq.webp';
import br from './art/pc/br.webp';
import bb from './art/pc/bb.webp';
import bn from './art/pc/bn.webp';
import bp from './art/pc/bp.webp';

export type PieceKind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Side = 'w' | 'b';

const IMG: Record<Side, Record<PieceKind, string>> = {
  w: { k: wk, q: wq, r: wr, b: wb, n: wn, p: wp },
  b: { k: bk, q: bq, r: br, b: bb, n: bn, p: bp },
};

export function spriteURL(kind: PieceKind, side: Side): string {
  return IMG[side][kind];
}

// 처음 화면에서 말이 깜빡이지 않게 미리 불러와요
for (const s of Object.values(IMG)) for (const u of Object.values(s)) new Image().src = u;
