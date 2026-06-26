import { useState } from "react";
import { C, PARKINGS, pesos } from "../constants";
import { Badge } from "../components/UI";
import MapView from "../components/MapView";

const HomeScreen = ({ user, setScreen, setParking }) => {
  const [q, setQ] = useState("");
  const list = PARKINGS.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.addr.toLowerCase().includes(q.toLowerCase())
  );
  const go = (p) => { setParking(p); setScreen("detail"); };

  return (
    <div style={{ flex: 1, overflow: "auto" }}>
      <div style={{ padding: "20px 20px 14px", background: C.surf }}>
        <div style={{ color: C.txS, fontSize: 13 }}>Hola, {user.name.split(" ")[0]} 👋</div>
        <div style={{ color: C.tx, fontSize: 21, fontWeight: 900, marginTop: 2, letterSpacing: -0.3 }}>¿Dónde vas a parcar?</div>
        <input
          placeholder="Buscar parqueadero, zona o dirección…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{
            marginTop: 14, width: "100%", background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 12, color: C.tx, padding: "11px 14px", fontSize: 14,
            outline: "none", boxSizing: "border-box", fontFamily: "inherit",
          }}
        />
      </div>

      <div style={{ padding: "14px 16px 8px" }}>
        <MapView onSelect={go} />
      </div>

      <div style={{ padding: "0 16px 24px" }}>
        <div style={{ color: C.txS, fontSize: 12, marginBottom: 10 }}>
          📍 {list.length} parqueaderos cerca a La Candelaria
        </div>
        {list.map((p) => (
          <div
            key={p.id}
            onClick={() => go(p)}
            style={{
              background: C.card, borderRadius: 14, padding: "14px 16px",
              marginBottom: 10, border: `1px solid ${C.border}`, cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: C.tx, fontWeight: 700, fontSize: 15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                <div style={{ color: C.txS, fontSize: 12, marginTop: 2 }}>{p.addr}</div>
              </div>
              <Badge color={p.avail > 5 ? C.ok : p.avail > 0 ? C.warn : C.err}>
                {p.avail > 0 ? `${p.avail} libres` : "Lleno"}
              </Badge>
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
              <span style={{ color: C.txS, fontSize: 12 }}>📍 {p.dist}</span>
              <span style={{ color: C.acc, fontSize: 12, fontWeight: 700 }}>{pesos(p.price)}/hr</span>
              <span style={{ color: C.txS, fontSize: 12 }}>⭐ {p.rating}</span>
            </div>
            <div style={{ marginTop: 10, height: 4, background: C.border, borderRadius: 4 }}>
              <div style={{ height: "100%", borderRadius: 4, width: `${Math.round(((p.total - p.avail) / p.total) * 100)}%`, background: p.avail > 5 ? C.ok : p.avail > 0 ? C.warn : C.err }} />
            </div>
            <div style={{ color: C.txS, fontSize: 11, marginTop: 4 }}>{p.total - p.avail}/{p.total} espacios ocupados</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomeScreen;
