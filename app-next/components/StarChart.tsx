import type { SyllabusBlock } from "@/lib/syllabus";

// A course drawn as a star chart: one constellation per block, one star per
// module, joined in the order you take them. As on a printed chart, size carries
// meaning: a bigger star is a longer module.

type Pt = [number, number];

// Star positions in a 240 x 132 field, by module count. Blocks take turns through
// the shapes so neighbouring constellations differ.
const SHAPES: Record<number, Pt[][]> = {
  3: [
    [[44, 92], [118, 38], [196, 78]],
    [[40, 42], [128, 96], [202, 50]],
    [[52, 104], [104, 58], [190, 30]],
    [[38, 60], [120, 30], [184, 100]],
  ],
  4: [
    [[34, 96], [88, 44], [150, 72], [208, 30]],
    [[40, 36], [82, 92], [158, 100], [200, 46]],
    [[36, 70], [100, 28], [142, 88], [206, 74]],
    [[46, 104], [70, 40], [146, 34], [196, 90]],
  ],
  5: [
    [[30, 46], [78, 92], [122, 40], [168, 98], [212, 52]],
    [[32, 98], [72, 50], [124, 34], [174, 58], [210, 102]],
  ],
};

function starsFor(n: number, i: number): Pt[] {
  const set = SHAPES[n];
  if (set) return set[i % set.length];
  // Any other count: an even zigzag, so a new module never breaks the page.
  return Array.from({ length: n }, (_, k): Pt => [30 + (180 * k) / Math.max(1, n - 1), k % 2 ? 40 : 92]);
}

export default function StarChart({ blocks }: { blocks: SyllabusBlock[] }) {
  return (
    <div className="chart">
      {blocks.map((b, i) => {
        const pts = starsFor(b.modules.length, i);
        return (
          <div className="constellation" key={b.name}>
            <svg className="sky" viewBox="0 0 240 132" aria-hidden="true">
              <path d={"M" + pts.map((p) => p.join(" ")).join("L")} />
              {pts.map(([x, y], k) => (
                <circle key={k} className={`s${k + 1}`} cx={x} cy={y} r={3 + (b.modules[k][1] - 25) / 3.5} />
              ))}
            </svg>
            <h3>{b.name}</h3>
            <ol>
              {b.modules.map(([title]) => (
                <li key={title}>{title}</li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
