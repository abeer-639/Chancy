import { cn } from "@/lib/utils";

const SIZE = 25;

// Deterministic pseudo-random modules: this is a decorative mock, not a scannable code.
function buildModules(seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= SIZE - 8 && y < 8) || (x < 8 && y >= SIZE - 8);

  const rects: { x: number; y: number }[] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!inFinder(x, y) && next() > 0.52) rects.push({ x, y });
    }
  }
  return rects;
}

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" rx="1.2" />
      <rect x="1" y="1" width="5" height="5" rx="0.8" fill="var(--qr-bg)" />
      <rect x="2" y="2" width="3" height="3" rx="0.6" />
    </g>
  );
}

export function MockQr({ label, className }: { label: string; className?: string }) {
  const modules = buildModules(20260930);
  return (
    <div
      className={cn("inline-block rounded-2xl p-3 shadow-[0_0_40px_-12px_var(--aurora)]", className)}
      style={{ background: "#ffffff", ["--qr-bg" as string]: "#ffffff" }}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} className="size-40" fill="var(--stormy-teal)">
        {modules.map(({ x, y }) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
        <Finder x={0} y={0} />
        <Finder x={SIZE - 7} y={0} />
        <Finder x={0} y={SIZE - 7} />
      </svg>
    </div>
  );
}
