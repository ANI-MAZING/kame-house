/** Dragon Ball mark with a distinct star arrangement for each destination. */
export default function DragonBall({ stars = 4 }: { stars?: number }) {
  const count = Math.max(1, Math.min(7, stars));
  const points = count === 1 ? [[20, 20]] : Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    return [20 + Math.cos(a) * (count > 4 ? 9 : 7), 20 + Math.sin(a) * (count > 4 ? 9 : 7)];
  });
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#ffb738" stroke="#d96b1a" strokeWidth="1.5" />
    <circle cx="20" cy="20" r="14.5" stroke="#ffdb7b" />
    <ellipse cx="12" cy="10" rx="5" ry="2.3" transform="rotate(-35 12 10)" fill="#fff7d9" opacity=".75" />
    {points.map(([x, y], i) => <path key={i} d="M0-3.2 .9-1 3.2-1 1.4.5 2 2.9 0 1.5-2 2.9-1.4.5-3.2-1-.9-1Z" fill="#c63a24" transform={`translate(${x} ${y})`} />)}
  </svg>;
}
