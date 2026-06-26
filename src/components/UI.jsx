import { C } from "../constants";

export const Badge = ({ children, color = C.acc }) => (
  <span style={{
    background: `${color}22`, color, fontSize: 11,
    padding: "2px 8px", borderRadius: 20, fontWeight: 700, whiteSpace: "nowrap",
  }}>{children}</span>
);

export const Btn = ({ children, onClick, outline, small, full, disabled, color, danger }) => {
  const bg = danger ? C.err : color || C.acc;
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: outline ? "transparent" : bg,
      color: outline ? bg : C.bg,
      border: `1.5px solid ${bg}`,
      borderRadius: 10,
      padding: small ? "7px 14px" : "13px 20px",
      fontSize: small ? 13 : 15,
      fontWeight: 700,
      width: full ? "100%" : "auto",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.4 : 1,
      letterSpacing: 0.2,
      fontFamily: "inherit",
      transition: "opacity 0.15s",
    }}>{children}</button>
  );
};

export const Inp = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ color: C.txS, fontSize: 12, display: "block", marginBottom: 5 }}>{label}</label>}
    <input {...props} style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 10,
      color: C.tx, padding: "11px 14px", width: "100%", fontSize: 14,
      outline: "none", boxSizing: "border-box", fontFamily: "inherit",
    }} />
  </div>
);

export const SectionTitle = ({ children, sub }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ color: C.tx, fontSize: 16, fontWeight: 800 }}>{children}</div>
    {sub && <div style={{ color: C.txS, fontSize: 12, marginTop: 2 }}>{sub}</div>}
  </div>
);
