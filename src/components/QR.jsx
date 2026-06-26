import { C } from "../constants";

const QR = ({ code }) => {
  const n = 21, cell = 10;
  return (
    <svg width={n * cell} height={n * cell} style={{ borderRadius: 8, display: "block" }}>
      <rect width={n * cell} height={n * cell} fill="white" />
      {Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => {
          const corner = (r < 7 && c < 7) || (r < 7 && c > n - 8) || (r > n - 8 && c < 7);
          const h = ((r * 29 + c * 13 + code.charCodeAt((r * 3 + c) % code.length)) % 6);
          return (corner || h < 2)
            ? <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill={C.bg} />
            : null;
        })
      )}
    </svg>
  );
};

export default QR;
