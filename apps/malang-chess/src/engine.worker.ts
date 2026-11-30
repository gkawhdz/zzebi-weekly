import { bestMove, type Difficulty } from './engine';

self.onmessage = (e: MessageEvent<{ id: number; fen: string; diff: Difficulty }>) => {
  const { id, fen, diff } = e.data;
  const move = bestMove(fen, diff);
  (self as unknown as Worker).postMessage({ id, move });
};
