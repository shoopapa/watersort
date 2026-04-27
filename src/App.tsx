import { useState } from "react";

// --- Level config: edit INITIAL_VIALS to change the puzzle ---
// Each inner array is a vial: index 0 = bottom, last index = top.
// Each color must appear exactly CAPACITY times across all vials.
// Add empty arrays [] for empty vials.

const CAPACITY = 4;

const INITIAL_VIALS: string[][] = [
  ["red", "blue", "green", "lime"], // 0
  ["orange", "purple", "pink", "brown"], // 1
  ["brown", "lime", "teal", "lime"], // 2
  ["red", "orange", "brown", "blue"], // 3
  ["green", "purple", "lime", "red"], // 4
  ["yellow", "cyan", "teal", "orange"], // 5
  ["pink", "brown", "red", "purple"], // 6
  ["lime", "yellow", "cyan", "green"], // 7
  ["teal", "pink", "blue", "lime"], // 8
  ["coral", "green", "orange", "teal"], // 9
  ["cyan", "coral", "yellow", "pink"], // 10
  ["blue", "coral", "purple", "brown"], // 11
  [], // 12 — empty
  [], // 13 — empty
];

const COLOR_MAP: Record<string, string> = {
  red:    "#922828",
  blue:   "#2B50CC",
  green:  "#3CC520",
  yellow: "#F0D020",
  orange: "#E88820",
  purple: "#6825A0",
  pink:   "#E07890",
  cyan:   "#00E5A5",
  brown:  "#8C8C8C",
  lime:   "#3A5820",
  teal:   "#78B2E5",
  coral:  "#C298D8",
};

// --- Game logic ---

function topColor(vial: string[]): string | null {
  return vial.length > 0 ? vial[vial.length - 1] : null;
}

function canPour(src: string[], dst: string[]): boolean {
  if (src.length === 0) return false;
  if (dst.length >= CAPACITY) return false;
  if (dst.length === 0) return true;
  return topColor(src) === topColor(dst);
}

function doPour(srcVial: string[], dstVial: string[]): [string[], string[]] {
  const src = [...srcVial];
  const dst = [...dstVial];
  const color = topColor(src)!;
  while (src.length > 0 && topColor(src) === color && dst.length < CAPACITY) {
    dst.push(src.pop()!);
  }
  return [src, dst];
}

function isWon(vials: string[][]): boolean {
  return vials.every(
    (v) =>
      v.length === 0 || (v.length === CAPACITY && v.every((c) => c === v[0])),
  );
}

// --- Components ---

interface VialProps {
  segments: string[];
  isSelected: boolean;
  onClick: () => void;
}

function Vial({ segments, isSelected, onClick }: VialProps) {
  return (
    <div
      className={`vial${isSelected ? " vial--selected" : ""}`}
      onClick={onClick}
    >
      {segments.map((color, i) => (
        <div
          key={i}
          className="segment"
          style={{ backgroundColor: COLOR_MAP[color] ?? "#ccc" }}
        />
      ))}
    </div>
  );
}

// --- App ---

export default function App() {
  const [vials, setVials] = useState<string[][]>(() =>
    INITIAL_VIALS.map((v) => [...v]),
  );
  const [selected, setSelected] = useState<number | null>(null);
  const won = isWon(vials);

  function handleVialClick(idx: number) {
    if (won) return;

    if (selected === null) {
      if (vials[idx].length === 0) return;
      setSelected(idx);
      return;
    }

    if (selected === idx) {
      setSelected(null);
      return;
    }

    if (canPour(vials[selected], vials[idx])) {
      const newVials = vials.map((v) => [...v]);
      const [newSrc, newDst] = doPour(newVials[selected], newVials[idx]);
      newVials[selected] = newSrc;
      newVials[idx] = newDst;
      setVials(newVials);
    }
    setSelected(null);
  }

  function handleReset() {
    setVials(INITIAL_VIALS.map((v) => [...v]));
    setSelected(null);
  }

  const topRow = [0, 1, 2, 3, 4, 5, 6];
  const bottomRow = [7, 8, 9, 10, 11, 12, 13];

  return (
    <div className="app">
      <h1>Water Sort</h1>
      {won && <div className="win-banner">You Win!</div>}
      <div className="board">
        <div className="row">
          {topRow.map((i) => (
            <Vial
              key={i}
              segments={vials[i]}
              isSelected={selected === i}
              onClick={() => handleVialClick(i)}
            />
          ))}
        </div>
        <div className="row">
          {bottomRow.map((i) => (
            <Vial
              key={i}
              segments={vials[i]}
              isSelected={selected === i}
              onClick={() => handleVialClick(i)}
            />
          ))}
        </div>
      </div>
      <button className="reset-btn" onClick={handleReset}>
        Reset
      </button>
    </div>
  );
}
