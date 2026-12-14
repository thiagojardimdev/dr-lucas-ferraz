/** Arcada dentária em traço fino (vista de cima), desenhada uma vez no topo. Puramente decorativa. */
const N = 14;
const dentes = Array.from({ length: N }, (_, i) => {
  const t = Math.PI * (0.06 + (0.88 * i) / (N - 1));
  const x = 300 - 230 * Math.cos(t);
  const y = 40 + 300 * Math.sin(t);
  const meio = Math.abs(i - (N - 1) / 2);
  const w = meio < 1 ? 26 : meio < 2 ? 22 : meio < 3 ? 24 : meio < 4 ? 28 : 40;
  const h = meio < 3 ? 22 : 34;
  const ang = (Math.atan2(300 * Math.cos(t), 230 * Math.sin(t)) * 180) / Math.PI;
  return { x, y, w, h, ang: -ang };
});

export function Arcada({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 420" fill="none" aria-hidden="true" className={`arcada ${className}`}>
      <path pathLength={1} d="M95 60 C 110 300, 230 330, 300 330 S 490 300, 505 60" stroke="currentColor" strokeWidth="1" opacity=".5" />
      {dentes.map((d, i) => (
        <rect
          key={i}
          pathLength={1}
          x={d.x - d.w / 2}
          y={d.y - d.h / 2}
          width={d.w}
          height={d.h}
          rx={Math.min(d.w, d.h) / 2.2}
          transform={`rotate(${d.ang.toFixed(1)} ${d.x.toFixed(1)} ${d.y.toFixed(1)})`}
          stroke="currentColor"
          strokeWidth="1.4"
          style={{ ["--i" as string]: i }}
        />
      ))}
    </svg>
  );
}
