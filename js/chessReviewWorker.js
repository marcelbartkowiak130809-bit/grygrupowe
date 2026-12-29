import { Chess } from "./vendor/chess-1.4.0.js";
import { reviewChessMove } from "./chessBot.js?v=20261217-20";

self.onmessage = ({ data }) => {
  try {
    const chess = new Chess(data.fen);
    const reviews = data.moves.map(move => reviewChessMove(chess, move));
    self.postMessage({ reviews });
  } catch {
    self.postMessage({ error:true });
  }
};
