import { useState } from "react";
import { C, pesos } from "../constants";
import { Btn, Inp } from "../components/UI";

const ReserveScreen = ({ parking, space, setScreen, setReservation }) => {
  const [step, setStep]   = useState(1);
  const [date, setDate]   = useState("");
  const [start, setStart] = useState("09:00");
  const [end, setEnd]     = useState("11:00");
  const [pay, setPay]     = useState("card");
  const [done, setDone]   = useState(false);

  const hrs = () => {
    const [sh] = start.split(":").map(Number);
    const [eh] = end.split(":").map(Number);
    return Math.max(1, eh - sh);
  };
  const total = hrs() * (parking?.price || 4500);

  const confirm = () => {
    setReservation({
      id:      `RES-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      parking: parking?.name || "Parqueadero Centro",
      space:   space?.label  || "A07",
      date:    date || "Hoy",
      start, end, total,
      qr: `PKB-${Date.now()}`,
    });
    setDone(true);
  };

  if (done) return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32 }}>
      <div style={{ width: 72, height: 72, borderRadius: 36, background: `${C.ok}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, marginBottom: 20 }}>✅</div>
      <div style={{ color: C.tx, fontSize: 22, fontWeight: 900, textAlign: "center" }}>¡Reserva confirmada!</div>
      <div style={{ color: C.txS, fontSize: 14, textAlign: "center", marginTop: 8, maxWidth: 260 }}>Tu espacio ha sido reservado. Encuentra tu QR de acceso en "Mis Reservas".</div>
      <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
        <Btn onClick={() => setScreen("my-res")}>Ver mi QR</Btn>
        <Btn outline onClick={() => setScreen("home")}>Inicio</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ flex: 1, overflow: "auto" }}>
      <div style={{ background: C.surf, padding: "20px", borderBottom: `1px solid ${C.border}` }}>
        <div onClick={() => step === 1 ? setScreen("detail") : setStep(1)} style={{ color: C.acc, cursor: "pointer", marginBottom: 12, fontSize: 13 }}>← Volver</div>
        <div style={{ color: C.tx, fontSize: 18, fontWeight: 900 }}>Reservar espacio</div>
        <div style={{ display: "flex", gap: 4, marginTop: 14, background: C.card, borderRadius: 10, padding: 3 }}>
          {["1. Horario", "2. Pago"].map((t, i) => (
            <div key={t} onClick={() => i === 0 && setStep(1)} style={{
              flex: 1, textAlign: "center", padding: "8px 0", borderRadius: 8, fontSize: 13,
              background: step === i + 1 ? C.acc : "transparent",
              color: step === i + 1 ? C.bg : C.txS,
              fontWeight: 700, cursor: "pointer",
            }}>{t}</div>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px" }}>
        {step === 1 && (
          <>
            <div style={{ background: C.card, borderRadius: 12, padding: 14, marginBottom: 16, border: `1px solid ${C.border}` }}>
              <div style={{ color: C.txS, fontSize: 12, marginBottom: 4 }}>Parqueadero seleccionado</div>
              <div style={{ color: C.tx, fontWeight: 700 }}>{parking?.name}</div>
              {space && <div style={{ color: C.txS, fontSize: 13, marginTop: 2 }}>Espacio: <span style={{ color: C.acc, fontWeight: 700 }}>{space.label}</span></div>}
            </div>

            <Inp label="Fecha de reserva" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Inp label="Hora de entrada" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
              <Inp label="Hora de salida"  type="time" value={end}   onChange={(e) => setEnd(e.target.value)} />
            </div>

            <div style={{ background: C.card, borderRadius: 12, padding: 14, marginBottom: 20, border: `1px solid ${C.border}` }}>
              {[["Duración", `${hrs()} hora(s)`], ["Tarifa", `${pesos(parking?.price || 4500)}/hr`]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: C.txS, fontSize: 13 }}>{k}</span>
                  <span style={{ color: C.tx, fontSize: 13 }}>{v}</span>
                </div>
              ))}
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: C.tx, fontWeight: 700 }}>Total estimado</span>
                <span style={{ color: C.acc, fontWeight: 900, fontSize: 20 }}>{pesos(total)}</span>
              </div>
            </div>

            <Btn full onClick={() => date && setStep(2)} disabled={!date}>Continuar al pago</Btn>
            {!date && <div style={{ color: C.txS, fontSize: 12, textAlign: "center", marginTop: 8 }}>Selecciona una fecha para continuar</div>}
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ color: C.tx, fontWeight: 700, marginBottom: 14, fontSize: 15 }}>Método de pago</div>
            {[["card", "Tarjeta crédito/débito", "💳"], ["pse", "PSE / Transferencia bancaria", "🏦"], ["cash", "Efectivo en sitio", "💵"]].map(([k, l, ic]) => (
              <div key={k} onClick={() => setPay(k)} style={{
                background: pay === k ? `${C.acc}18` : C.card,
                border: `1.5px solid ${pay === k ? C.acc : C.border}`,
                borderRadius: 12, padding: "14px 16px", marginBottom: 10,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 12,
              }}>
                <span style={{ fontSize: 22 }}>{ic}</span>
                <span style={{ color: C.tx, fontSize: 14, flex: 1 }}>{l}</span>
                {pay === k && <span style={{ color: C.acc, fontWeight: 700 }}>✓</span>}
              </div>
            ))}

            {pay === "card" && (
              <div style={{ marginTop: 8 }}>
                <Inp label="Número de tarjeta" placeholder="4242 4242 4242 4242" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Inp label="Vencimiento" placeholder="MM/AA" />
                  <Inp label="CVV" placeholder="123" />
                </div>
              </div>
            )}

            <div style={{ background: C.card, borderRadius: 12, padding: "13px 16px", marginBottom: 20, marginTop: 8, border: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: C.tx, fontWeight: 700 }}>Total a pagar</span>
              <span style={{ color: C.acc, fontWeight: 900, fontSize: 22 }}>{pesos(total)}</span>
            </div>

            <Btn full onClick={confirm}>Confirmar y pagar</Btn>
            <div style={{ color: C.txS, fontSize: 11, textAlign: "center", marginTop: 10 }}>🔒 Pago procesado con TLS · Datos cifrados</div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReserveScreen;
