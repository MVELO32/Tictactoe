import { useState, useEffect, useRef } from "react";
import "./App.css";

const WINS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function checkResult(board) {
  for (const [a,b,c] of WINS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return { winner: board[a], line: [a,b,c] };
  }
  if (board.every(Boolean)) return { winner: "draw", line: [] };
  return null;
}

function minimax(board, isMax, alpha, beta) {
  const result = checkResult(board);
  if (result) {
    if (result.winner === "O") return 10;
    if (result.winner === "X") return -10;
    return 0;
  }
  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "O";
        best = Math.max(best, minimax(board, false, alpha, beta));
        board[i] = null;
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "X";
        best = Math.min(best, minimax(board, true, alpha, beta));
        board[i] = null;
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  }
}

function getBestMove(board) {
  let best = -Infinity, move = -1;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = "O";
      const score = minimax(board, false, -Infinity, Infinity);
      board[i] = null;
      if (score > best) { best = score; move = i; }
    }
  }
  return move;
}

const MODES = ["vs Human", "vs AI (Easy)", "vs AI (Hard)"];

export default function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [current, setCurrent] = useState("X");
  const [result, setResult] = useState(null);
  const [scores, setScores] = useState({ X: 0, O: 0, D: 0 });
  const [mode, setMode] = useState(2);
  const [thinking, setThinking] = useState(false);
  const thinkingRef = useRef(false);

  const isAI = mode > 0 && current === "O" && !result;

  useEffect(() => {
    if (!isAI || thinkingRef.current) return;
    thinkingRef.current = true;
    setThinking(true);
    const delay = setTimeout(() => {
      const b = [...board];
      let move;
      if (mode === 1) {
        const empty = b.map((v,i) => v ? null : i).filter(i => i !== null);
        move = empty[Math.floor(Math.random() * empty.length)];
      } else {
        move = getBestMove(b);
      }
      if (move !== undefined && move !== -1) {
        b[move] = "O";
        const r = checkResult(b);
        setBoard(b);
        if (r) {
          setResult(r);
          setScores(s => ({
            ...s,
            [r.winner === "draw" ? "D" : r.winner]: s[r.winner === "draw" ? "D" : r.winner] + 1
          }));
        } else {
          setCurrent("X");
        }
      }
      thinkingRef.current = false;
      setThinking(false);
    }, 400);
    return () => clearTimeout(delay);
  }, [board, isAI, mode]);

  function handleClick(i) {
    if (board[i] || result || (mode > 0 && current === "O")) return;
    const b = [...board];
    b[i] = current;
    const r = checkResult(b);
    setBoard(b);
    if (r) {
      setResult(r);
      setScores(s => ({
        ...s,
        [r.winner === "draw" ? "D" : r.winner]: s[r.winner === "draw" ? "D" : r.winner] + 1
      }));
    } else {
      setCurrent(current === "X" ? "O" : "X");
    }
  }

  function reset() {
    setBoard(Array(9).fill(null));
    setCurrent("X");
    setResult(null);
    thinkingRef.current = false;
    setThinking(false);
  }

  function changeMode(m) {
    setMode(m);
    setBoard(Array(9).fill(null));
    setCurrent("X");
    setResult(null);
    setScores({ X: 0, O: 0, D: 0 });
    thinkingRef.current = false;
    setThinking(false);
  }

  const winLine = result?.line || [];

  function statusText() {
    if (thinking) return "AI is thinking…";
    if (!result) return `${current}'s turn${mode > 0 && current === "O" ? " (AI)" : ""}`;
    if (result.winner === "draw") return "It's a draw!";
    const who = mode > 0 && result.winner === "O" ? "AI" : result.winner;
    return `${who} wins! 🎉`;
  }

  return (
    <div className="app">
      <h1>Tic Tac Toe</h1>

      <div className="mode-tabs">
        {MODES.map((label, i) => (
          <button
            key={i}
            className={"tab" + (mode === i ? " active" : "")}
            onClick={() => changeMode(i)}
          >{label}</button>
        ))}
      </div>

      <div className="scores">
        <div className="score-card x">
          <span className="label">X {mode > 0 ? "(You)" : ""}</span>
          <span className="value">{scores.X}</span>
        </div>
        <div className="score-card draw">
          <span className="label">Draw</span>
          <span className="value">{scores.D}</span>
        </div>
        <div className="score-card o">
          <span className="label">O {mode > 0 ? "(AI)" : ""}</span>
          <span className="value">{scores.O}</span>
        </div>
      </div>

      <p className="status">{statusText()}</p>

      <div className={"board" + (thinking ? " board--thinking" : "")}>
        {board.map((val, i) => (
          <button
            key={i}
            className={[
              "cell",
              val ? "taken" : "",
              val === "X" ? "x-mark" : val === "O" ? "o-mark" : "",
              winLine.includes(i) ? "winner" : ""
            ].join(" ").trim()}
            onClick={() => handleClick(i)}
            aria-label={val || `cell ${i + 1}`}
          >
            {val}
          </button>
        ))}
      </div>

      <button className="reset-btn" onClick={reset}>New game</button>
    </div>
  );
}
