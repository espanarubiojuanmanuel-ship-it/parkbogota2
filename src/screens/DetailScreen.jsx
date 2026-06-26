import { C, mkSpaces } from "../constants";
import { Badge, Btn } from "../components/UI";

const DetailScreen = ({ parking, setScreen, setSpace }) => {
  const sp = mkSpaces(parking.total, parking.avail);
  const sc = (s) => s === "available" ? C.ok : s === "reserved" ? C.acc : C.border;

  const click = (s) => {
    if (s.status === "available") { setSpace(s); setScreen("reserve"); }
  };

  return (
    <div style={{ flex: 1, overflow: "auto" }}>
      <div style={{ background: C.surf, padding: "20px", borderBottom: `1px solid ${C.border}` }}>
        <div onClick={() => setScreen("home")} style={{ color: C.acc, cursor: "pointer", marginBottom: 12, fontSize: 13 }}>← Volver al inicio</div>
        <div style={{ color: C.tx, fontSize: 19, fontWeight: 900, letterSpacing: -0.3 }}>{parking.name}</div>
        <div style={{ color: C.txS, fontSize: 13, marginTop: 3 }}>{parking.addr}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          <Badge color={C.ok}>{parking.avail} disponibles</Badge>
          <Badge color={C.err}>{parking.total - parking.avail} ocupados</Badge>
          <Badge color={C.acc}>${parking.price.toLocaleString("es-CO")}/hr</Badge>
          <Badge color={C.txS}>⭐ {parking.rating}</Badge>
        </div>
      </div>

      <div style={{ padding: "16px" }}>
        <div style={{ color: C.tx, fontWeight: 700, marginBottom: 10, fontSize: 15 }}>Selecciona un espacio</div>
        <div style={{ display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
          {[["available", C.ok, "Disponible"], ["reserved", C.acc, "Reservado"], ["occupied", C.border, "Ocupado"]].map(([s, c, l]) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: c }} />
              <span style={{ color: C.txS, fontSize: 11 }}>{l}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: 20 }}>
          {sp.map((s) => (
            <div
              key={s.id}
              onClick={() => click(s)}
              style={{
                background: `${sc(s.status)}${s.status === "occupied" ? "18" : "2a"}`,
                border: `1.5px solid ${sc(s.status)}`,
                borderRadius: 8, padding: "8px 4px", textAlign: "center",
                cursor: s.status === "available" ? "pointer" : "default",
                opacity: s.status === "occupied" ? 0.35 : 1,
              }}
            >
              <div style={{ fontSize: 10, color: s.status === "occupied" ? C.txS : C.tx, fontWeight: 700 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <Btn full onClick={() => setScreen("reserve")}>Continuar sin seleccionar espacio</Btn>
        <div style={{ color: C.txS, fontSize: 12, textAlign: "center", marginTop: 8 }}>
          El sistema asignará el mejor espacio disponible
        </div>
      </div>
    </div>
  );
};

export default DetailScreen;
