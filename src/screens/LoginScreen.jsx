import { useState } from "react";
import { C } from "../constants";
import { Btn, Inp } from "../components/UI";
const LoginScreen = ({ onLogin }) => {
  const [f, setF] = useState({ email: "", pass: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const go = async () => {
  try {
    const response = await fetch("http://localhost:4000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: f.email, password: f.pass }),
    });
    if (!response.ok) {
      setErr("Credenciales inválidas o usuario inactivo.");
      return;
    }
    const user = await response.json();
    onLogin({ id: user.id, name: user.nombre, email: user.email }, user.rol);
  } catch (error) {
    setErr("No se pudo conectar con el servidor.");
  }
};
  return (
    <div style={{ flex: 1, padding: "32px 24px", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "auto" }}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ width: 68, height: 68, background: C.acc, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 30, fontWeight: 900, color: C.bg }}>P</div>
        <div style={{ color: C.tx, fontSize: 28, fontWeight: 900, letterSpacing: -0.5 }}>ParkBogotá</div>
        <div style={{ color: C.txS, fontSize: 14, marginTop: 4 }}>Gestión inteligente de parqueaderos</div>
      </div>
      <Inp label="Correo electrónico" type="email" placeholder="tu@correo.com" value={f.email} onChange={set("email")} onKeyDown={(e) => e.key === "Enter" && go()} />
      <Inp label="Contraseña" type="password" placeholder="••••••••" value={f.pass} onChange={set("pass")} onKeyDown={(e) => e.key === "Enter" && go()} />
      {err && (
        <div style={{ color: C.err, fontSize: 12, marginBottom: 14, padding: "9px 12px", background: `${C.err}18`, borderRadius: 8 }}>{err}</div>
      )}
      <Btn full onClick={go}>Iniciar sesión</Btn>
      <div style={{ marginTop: 24, textAlign: "center", color: C.txS, fontSize: 12 }}>
        ¿Olvidaste tu contraseña?{" "}
        <span style={{ color: C.acc, cursor: "pointer" }}>Recuperar acceso</span>
      </div>
      <div style={{ marginTop: 28, background: C.card, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.border}` }}>
        <div style={{ color: C.txS, fontSize: 11, marginBottom: 6, fontWeight: 700 }}>CUENTAS DE DEMO</div>
        <div style={{ color: C.tx, fontSize: 12, marginBottom: 4 }}>🚗 Cliente: cualquier@email.com / 123456</div>
        <div style={{ color: C.tx, fontSize: 12 }}>🔧 Admin: admin@parking.co / admin123</div>
      </div>
    </div>
  );
};
export default LoginScreen;

