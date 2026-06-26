import { useState } from "react";
import { C, pesos } from "../constants";
import { Btn } from "../components/UI";
import QR from "../components/QR";

const MyResScreen = ({ reservation, setScreen }) => {
  const [showQR, setShowQR] = useState(false);

  if (!reservation) return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32 }}>
      <div style={{ fontSize: 52, marginBottom: 16 }}>📋</div>
      <div style={{ color: C.tx, fontSize: 18, fontWeight: 800 }}>Sin reservas activas</div>
      <div style={{ color: C.txS, fontSize: 14, textAlign: "center", marginTop: 8, maxWidth: 240 }}>
        Busca un parqueadero disponible y realiza tu primera reserva
      </div>
      <div style={{ marginTop: 24 }}>
        <Btn onClick={() => setScreen("home")}>Buscar parqueadero</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
      <div style={{ color: C.tx, fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Mis reservas</div>
      <div style={{ background: C.card, borderRadius: 16, border: `2px solid ${C.acc}`, overflow: "hidden", marginBottom: 16 }}>
        <div style={{ background: `${C.acc}15`, padding: "12px 16px", borderBottom: `1px solid ${C.acc}40`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ background: `${C.ok}22`, color: C.ok, fontSize: 11, padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>● Activa</span>
          <span style={{ color: C.txS, fontSize: 12, fontFamily: "monospace" }}>{reservation.id}</span>
        </div>
        <div style={{ padding: 16 }}>
          <div style={{ color: C.tx, fontWeight: 700, fontSize: 16 }}>{reservation.parking}</div>
          <div style={{ color: C.txS, fontSize: 13, marginTop: 2, marginBottom: 14 }}>
            Espacio asignado: <span style={{ color: C.acc, fontWeight: 700 }}>{reservation.space}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
            {[["Fecha", reservation.date], ["Entrada", reservation.start], ["Salida", reservation.end], ["Total", pesos(reservation.total)]].map(([k, v]) => (
              <div key={k} style={{ background: C.surf, borderRadius: 8, padding: "9px 10px" }}>
                <div style={{ color: C.txS, fontSize: 11 }}>{k}</div>
                <div style={{ color: k === "Total" ? C.acc : C.tx, fontWeight: 700, fontSize: 14 }}>{v}</div>
              </div>
            ))}
          </div>
          <Btn full onClick={() => setShowQR((v) => !v)}>
            {showQR ? "Ocultar código QR" : "Mostrar QR de acceso"}
          </Btn>
          {showQR && (
            <div style={{ textAlign: "center", marginTop: 20 }}>
              <div style={{ display: "inline-block", background: "white", padding: 16, borderRadius: 16, border: `3px solid ${C.acc}` }}>
                <QR code={reservation.qr} />
              </div>
              <div style={{ color: C.txS, fontSize: 12, marginTop: 10 }}>
                Presenta este código al sensor de entrada/salida
              </div>
              <div style={{ color: C.txS, fontSize: 10, fontFamily: "monospace", marginTop: 4, letterSpacing: 2 }}>
                {reservation.qr}
              </div>
            </div>
          )}
        </div>
      </div>
      <div style={{ color: C.txS, fontSize: 12, textAlign: "center", padding: "8px 0" }}>
        Historial de reservas anteriores — próximamente
      </div>
    </div>
  );
};

export default MyResScreen;
