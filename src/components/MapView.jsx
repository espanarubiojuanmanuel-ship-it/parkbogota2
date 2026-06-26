import { C, PARKINGS } from "../constants";

const MapView = ({ onSelect }) => (
  <svg viewBox="0 0 340 190" style={{ width: "100%", borderRadius: 14, background: "#13151e", display: "block" }}>
    {[45, 90, 135].map(y => <line key={y} x1="0" y1={y} x2="340" y2={y} stroke="#1f2230" strokeWidth={y === 90 ? 14 : 7} />)}
    {[85, 170, 255].map(x => <line key={x} x1={x} y1="0" x2={x} y2="190" stroke="#1f2230" strokeWidth={x === 170 ? 14 : 7} />)}
    {[
      [8,6,68,28],[95,6,68,28],[182,6,68,28],[262,6,68,28],
      [8,52,68,28],[95,52,68,28],[182,52,68,28],[262,52,68,28],
      [8,98,68,28],[95,98,68,28],[182,98,68,28],[262,98,68,28],
      [8,144,68,36],[95,144,68,36],[182,144,68,36],[262,144,68,36],
    ].map(([x,y,w,h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#1c1f2b" rx="3" />)}
    <circle cx="170" cy="90" r="16" fill={`${C.info}30`} />
    <circle cx="170" cy="90" r="7" fill={C.info} />
    {[[85, 52, 0],[200, 140, 1],[270, 65, 2]].map(([px, py, i]) => (
      <g key={i} onClick={() => onSelect(PARKINGS[i])} style={{ cursor: "pointer" }}>
        <circle cx={px} cy={py} r="16" fill={PARKINGS[i].avail > 5 ? C.ok : C.err} opacity="0.9" />
        <text x={px} y={py + 4} textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">P</text>
        <text x={px} y={py + 17} textAnchor="middle" fill={C.txS} fontSize="8">{PARKINGS[i].avail} lib.</text>
      </g>
    ))}
    <rect x="8" y="172" width="8" height="8" rx="2" fill={C.ok} />
    <text x="20" y="180" fill={C.txS} fontSize="9">Disponible</text>
    <rect x="88" y="172" width="8" height="8" rx="2" fill={C.err} />
    <text x="100" y="180" fill={C.txS} fontSize="9">Casi lleno</text>
    <circle cx="178" cy="176" r="4" fill={C.info} />
    <text x="187" y="180" fill={C.txS} fontSize="9">Tu ubicación</text>
  </svg>
);

export default MapView;
