export function CaptainBadge({ size }: { size: number }) {
  const d = Math.max(14, Math.round(size * 0.34));
  return (
    <span
      aria-label="Captain"
      className="absolute -top-1 -right-1 flex items-center justify-center rounded-full font-black leading-none"
      style={{
        width: d,
        height: d,
        fontSize: Math.round(d * 0.6),
        backgroundColor: "#FFD166",
        color: "#0E2F21",
        border: "2px solid #0E2F21",
      }}
    >
      C
    </span>
  );
}
