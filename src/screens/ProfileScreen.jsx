import { useState, useEffect } from "react";
import { C, pesos } from "../constants";
import { Btn, Inp, Badge, SectionTitle } from "../components/UI";
const ProfileScreen = ({ user, onLogout }) => {
  const [mode, setMode] = useState("menu"); // menu | vehicles | history | methods | notifications | security
  
  // Vehículos
  const [vehicles, setVehicles] = useState([]);
  const [newVehicle, setNewVehicle] = useState({ placa: "", marca: "", modelo: "", color: "", tipo: "carro" });
  const [vehErr, setVehErr] = useState("");
  const [vehOk, setVehOk] = useState("");
  // Historial
  const [history, setHistory] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  // Seguridad
  const [passForm, setPassForm] = useState({ current: "", newPass: "", confirm: "" });
  const [passErr, setPassErr] = useState("");
  const [passOk, setPassOk] = useState("");
  // Notificaciones & Pagos (Simulado Alta Fidelidad)
  const [cards, setCards] = useState([
    { id: 1, type: "Visa", last4: "4242", exp: "12/28" },
    { id: 2, type: "Mastercard", last4: "8891", exp: "05/29" }
  ]);
  const [newCard, setNewCard] = useState({ number: "", exp: "", cvv: "" });
  const [showAddCard, setShowAddCard] = useState(false);
  const [notifs, setNotifs] = useState({ sms: true, email: true, push: false });
  // Efectos de carga de datos
  useEffect(() => {
    if (mode === "vehicles" && user?.id) {
      loadVehicles();
    } else if (mode === "history" && user?.id) {
      loadHistory();
    }
  }, [mode, user]);
  // Cargar vehículos desde el servidor
  const loadVehicles = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/usuarios/${user.id}/vehiculos`);
      if (res.ok) {
        const data = await res.json();
        setVehicles(data);
      }
    } catch (err) {
      console.error("Error cargando vehículos", err);
    }
  };
  // Guardar nuevo vehículo en el servidor
  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setVehErr("");
    setVehOk("");
    
    if (!newVehicle.placa || newVehicle.placa.trim().length < 6) {
      setVehErr("La placa debe tener al menos 6 caracteres.");
      return;
    }
    try {
      const res = await fetch("http://localhost:4000/api/vehiculos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conductor_id: user.id,
          placa: newVehicle.placa.toUpperCase().trim(),
          marca: newVehicle.marca,
          modelo: newVehicle.modelo,
          color: newVehicle.color,
          tipo: newVehicle.tipo
        })
      });
      const data = await res.json();
      if (res.ok) {
        setVehOk("Vehículo registrado con éxito.");
        setNewVehicle({ placa: "", marca: "", modelo: "", color: "", tipo: "carro" });
        loadVehicles();
      } else {
        setVehErr(data.error || "No se pudo registrar el vehículo.");
      }
    } catch (err) {
      setVehErr("Error al conectar con el servidor.");
    }
  };
  // Eliminar vehículo
  const handleDeleteVehicle = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este vehículo?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/vehiculos/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        loadVehicles();
      }
    } catch (err) {
      console.error("Error al eliminar vehículo", err);
    }
  };
  // Cargar historial de reservas
  const loadHistory = async () => {
    setHistLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/reservas/usuario/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Error al cargar historial", err);
    } finally {
      setHistLoading(false);
    }
  };
  // Cambiar contraseña en el servidor
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassErr("");
    setPassOk("");
    if (passForm.newPass.length < 6) {
      setPassErr("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (passForm.newPass !== passForm.confirm) {
      setPassErr("Las contraseñas nuevas no coinciden.");
      return;
    }
    try {
      const res = await fetch(`http://localhost:4000/api/usuarios/${user.id}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passForm.newPass })
      });
      const data = await res.json();
      if (res.ok) {
        setPassOk("Contraseña actualizada con éxito.");
        setPassForm({ current: "", newPass: "", confirm: "" });
      } else {
        setPassErr(data.error || "No se pudo actualizar la contraseña.");
      }
    } catch (err) {
      setPassErr("Error de red al actualizar la contraseña.");
    }
  };
  // Agregar tarjeta simulada
  const handleAddCard = (e) => {
    e.preventDefault();
    if (newCard.number.length < 16) return;
    const last4 = newCard.number.slice(-4);
    const type = newCard.number.startsWith("4") ? "Visa" : "Mastercard";
    setCards([...cards, { id: Date.now(), type, last4, exp: newCard.exp || "12/30" }]);
    setNewCard({ number: "", exp: "", cvv: "" });
    setShowAddCard(false);
  };
  // Eliminar tarjeta
  const handleDeleteCard = (id) => {
    setCards(cards.filter(c => c.id !== id));
  };
  // RENDER: Menu Principal
  if (mode === "menu") {
    return (
      <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
        <div style={{ color: C.tx, fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Mi perfil</div>
        <div style={{ background: C.card, borderRadius: 16, padding: 20, border: `1px solid ${C.border}`, marginBottom: 16, textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: `${C.acc}22`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", fontSize: 24, color: C.acc, fontWeight: 900 }}>
            {user?.name ? user.name[0].toUpperCase() : "U"}
          </div>
          <div style={{ color: C.tx, fontWeight: 800, fontSize: 17 }}>{user?.name || "Usuario"}</div>
          <div style={{ color: C.txS, fontSize: 13, marginTop: 4 }}>{user?.email || "correo@email.com"}</div>
          <span style={{ display: "inline-block", marginTop: 8, background: `${C.ok}22`, color: C.ok, fontSize: 11, padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>Cuenta activa</span>
        </div>
        {[
          ["🚗", "Mis vehículos",       "Gestiona tus placas registradas", "vehicles"],
          ["📜", "Historial",           "Ver todos tus ingresos",          "history"],
          ["💳", "Métodos de pago",     "Tarjetas guardadas",              "methods"],
          ["🔔", "Notificaciones",      "Configura alertas",               "notifications"],
          ["🔒", "Seguridad",           "Cambiar contraseña",              "security"],
        ].map(([ic, t, s, key]) => (
          <div key={t} onClick={() => setMode(key)} style={{ background: C.card, borderRadius: 12, padding: "13px 16px", marginBottom: 8, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
            <span style={{ fontSize: 20 }}>{ic}</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: C.tx, fontWeight: 600, fontSize: 14 }}>{t}</div>
              <div style={{ color: C.txS, fontSize: 12 }}>{s}</div>
            </div>
            <span style={{ color: C.txS }}>›</span>
          </div>
        ))}
        <div style={{ marginTop: 12 }}>
          <Btn full danger outline onClick={onLogout}>Cerrar sesión</Btn>
        </div>
      </div>
    );
  }
  // RENDER: Cabecera común de sub-pantallas
  const renderHeader = (title, sub) => (
    <div style={{ background: C.surf, padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
      <div onClick={() => setMode("menu")} style={{ color: C.acc, cursor: "pointer", fontSize: 22, fontWeight: 900 }}>←</div>
      <div>
        <div style={{ color: C.tx, fontSize: 16, fontWeight: 800 }}>{title}</div>
        <div style={{ color: C.txS, fontSize: 11 }}>{sub}</div>
      </div>
    </div>
  );
  // RENDER: Vehículos
  if (mode === "vehicles") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {renderHeader("Mis vehículos", "Gestiona tus placas registradas")}
        
        <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
          <div style={{ marginBottom: 20 }}>
            {vehicles.length === 0 ? (
              <div style={{ background: C.card, padding: 20, borderRadius: 12, textAlign: "center", color: C.txS, fontSize: 13, border: `1px dashed ${C.border}` }}>
                No tienes vehículos registrados. Registra uno abajo.
              </div>
            ) : (
              vehicles.map(v => (
                <div key={v.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 16px", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{v.tipo === "moto" ? "🏍️" : v.tipo === "bicicleta" ? "🚲" : "🚗"}</span>
                      <span style={{ color: C.tx, fontWeight: 800, fontSize: 15, letterSpacing: 0.5 }}>{v.placa}</span>
                      <Badge color={C.info}>{v.tipo.toUpperCase()}</Badge>
                    </div>
                    {v.marca && <div style={{ color: C.txS, fontSize: 12, marginTop: 4 }}>{v.marca} {v.modelo} · {v.color}</div>}
                  </div>
                  <button onClick={() => handleDeleteVehicle(v.id)} style={{ background: "transparent", border: "none", color: C.err, fontSize: 16, cursor: "pointer", padding: 8 }}>🗑️</button>
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleAddVehicle} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16 }}>
            <div style={{ color: C.tx, fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Registrar nuevo vehículo</div>
            
            {vehErr && <div style={{ color: C.err, background: `${C.err}15`, padding: "8px 12px", borderRadius: 8, fontSize: 11, marginBottom: 12 }}>{vehErr}</div>}
            {vehOk && <div style={{ color: C.ok, background: `${C.ok}15`, padding: "8px 12px", borderRadius: 8, fontSize: 11, marginBottom: 12 }}>{vehOk}</div>}
            <Inp label="Placa (Obligatorio)" placeholder="Ej: ABC123" value={newVehicle.placa} onChange={e => setNewVehicle({ ...newVehicle, placa: e.target.value })} required />
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Inp label="Marca" placeholder="Ej: Mazda" value={newVehicle.marca} onChange={e => setNewVehicle({ ...newVehicle, marca: e.target.value })} />
              <Inp label="Modelo" placeholder="Ej: 3" value={newVehicle.modelo} onChange={e => setNewVehicle({ ...newVehicle, modelo: e.target.value })} />
            </div>
            <Inp label="Color" placeholder="Ej: Gris" value={newVehicle.color} onChange={e => setNewVehicle({ ...newVehicle, color: e.target.value })} />
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: C.txS, fontSize: 12, display: "block", marginBottom: 5 }}>Tipo de vehículo</label>
              <select value={newVehicle.tipo} onChange={e => setNewVehicle({ ...newVehicle, tipo: e.target.value })} style={{ width: "100%", background: C.surf, border: `1px solid ${C.border}`, color: C.tx, borderRadius: 10, padding: 12, outline: "none", fontSize: 14, fontFamily: "inherit" }}>
                <option value="carro">Automóvil (Carro)</option>
                <option value="moto">Motocicleta</option>
                <option value="bicicleta">Bicicleta</option>
                <option value="electrico">Vehículo Eléctrico</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <Btn full type="submit">Agregar vehículo</Btn>
          </form>
        </div>
      </div>
    );
  }
  // RENDER: Historial
  if (mode === "history") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {renderHeader("Historial", "Ver todos tus ingresos")}
        <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
          {histLoading ? (
            <div style={{ textAlign: "center", color: C.txS, marginTop: 40 }}>Cargando historial...</div>
          ) : history.length === 0 ? (
            <div style={{ background: C.card, padding: 30, borderRadius: 12, textAlign: "center", color: C.txS, fontSize: 13, border: `1px dashed ${C.border}` }}>
              Aún no tienes registros de parqueos en el sistema.
            </div>
          ) : (
            history.map(h => {
              const stColors = {
                completada: C.ok,
                activa: C.info,
                pendiente: C.warn,
                cancelada: C.err,
                no_show: C.txS
              };
              return (
                <div key={h.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 14, marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div>
                      <div style={{ color: C.tx, fontWeight: 700, fontSize: 14 }}>{h.parqueadero}</div>
                      <div style={{ color: C.txS, fontSize: 11, marginTop: 2 }}>Código: RES-{h.id}</div>
                    </div>
                    <Badge color={stColors[h.estado] || C.acc}>{h.estado.toUpperCase()}</Badge>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: C.surf, padding: "8px 12px", borderRadius: 8, marginBottom: 10 }}>
                    <div>
                      <div style={{ color: C.txS, fontSize: 10 }}>FECHA Y HORARIO</div>
                      <div style={{ color: C.tx, fontSize: 12, fontWeight: 600, marginTop: 2 }}>{h.fecha.slice(0, 10)}</div>
                      <div style={{ color: C.txS, fontSize: 11 }}>{h.hora_entrada.slice(0, 5)} - {h.hora_salida.slice(0, 5)}</div>
                    </div>
                    <div>
                      <div style={{ color: C.txS, fontSize: 10 }}>CELDA / TARIFA</div>
                      <div style={{ color: C.acc, fontSize: 12, fontWeight: 700, marginTop: 2 }}>Celda {h.espacio}</div>
                      <div style={{ color: C.tx, fontSize: 12, fontWeight: 600 }}>{pesos(Number(h.total))}</div>
                    </div>
                  </div>
                  <div style={{ color: C.txS, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                    <span>🎫 Código QR:</span>
                    <span style={{ fontFamily: "monospace", letterSpacing: 0.5, color: C.tx }}>{h.codigo_qr}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }
  // RENDER: Métodos de Pago
  if (mode === "methods") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {renderHeader("Métodos de pago", "Tarjetas guardadas")}
        <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
          {/* Tarjeta Visual Estilo Glassmorphism */}
          <div style={{ background: "linear-gradient(135deg, #1f2235 0%, #11131e 100%)", borderRadius: 16, padding: 20, marginBottom: 20, border: `1px solid ${C.acc}50`, position: "relative", overflow: "hidden", boxShadow: `0 8px 30px ${C.bg}` }}>
            <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, background: `${C.acc}15`, borderRadius: 40 }} />
            <div style={{ color: C.acc, fontSize: 18, fontWeight: 900, marginBottom: 25 }}>ParkBogotá VIP</div>
            <div style={{ color: C.tx, fontSize: 20, fontFamily: "monospace", letterSpacing: 2, marginBottom: 20 }}>
              ••••  ••••  ••••  {cards.length > 0 ? cards[0].last4 : "0000"}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <div style={{ color: C.txS, fontSize: 9 }}>PROPIETARIO</div>
                <div style={{ color: C.tx, fontSize: 12, fontWeight: 600, textTransform: "uppercase" }}>{user?.name || "USUARIO"}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ color: C.txS, fontSize: 9 }}>VENCE</div>
                <div style={{ color: C.tx, fontSize: 12, fontWeight: 600 }}>{cards.length > 0 ? cards[0].exp : "12/29"}</div>
              </div>
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            {cards.map(c => (
              <div key={c.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 16px", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 22 }}>💳</span>
                  <div>
                    <div style={{ color: C.tx, fontWeight: 700, fontSize: 14 }}>{c.type} terminado en {c.last4}</div>
                    <div style={{ color: C.txS, fontSize: 12 }}>Expira: {c.exp}</div>
                  </div>
                </div>
                <button onClick={() => handleDeleteCard(c.id)} style={{ background: "transparent", border: "none", color: C.err, fontSize: 16, cursor: "pointer", padding: 8 }}>🗑️</button>
              </div>
            ))}
          </div>
          {showAddCard ? (
            <form onSubmit={handleAddCard} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16 }}>
              <div style={{ color: C.tx, fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Agregar tarjeta de crédito</div>
              <Inp label="Número de tarjeta" placeholder="4242 4242 4242 4242" value={newCard.number} onChange={e => setNewCard({ ...newCard, number: e.target.value })} required maxLength="16" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Inp label="Expedición (MM/AA)" placeholder="12/30" value={newCard.exp} onChange={e => setNewCard({ ...newCard, exp: e.target.value })} required maxLength="5" />
                <Inp label="CVV" placeholder="123" value={newCard.cvv} onChange={e => setNewCard({ ...newCard, cvv: e.target.value })} required maxLength="3" />
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <Btn full type="submit">Guardar</Btn>
                <Btn outline full onClick={() => setShowAddCard(false)}>Cancelar</Btn>
              </div>
            </form>
          ) : (
            <Btn full onClick={() => setShowAddCard(true)}>+ Agregar nuevo método de pago</Btn>
          )}
        </div>
      </div>
    );
  }
  // RENDER: Notificaciones
  if (mode === "notifications") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {renderHeader("Notificaciones", "Configura tus alertas")}
        <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "6px 16px", marginBottom: 20 }}>
            {[
              ["sms", "Notificaciones por SMS", "Recibe alertas de entrada/salida y recordatorios de pago por mensaje de texto."],
              ["email", "Alertas por Correo", "Recibe correos con tu código QR de reserva y las facturas electrónicas de pago."],
              ["push", "Notificaciones Push en App", "Configura alertas de proximidad y cambios de estado de sensores en tu celular."]
            ].map(([k, t, d]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", justifySpace: "between", padding: "16px 0", borderBottom: k !== "push" ? `1px solid ${C.border}` : "none" }}>
                <div style={{ flex: 1, paddingRight: 16 }}>
                  <div style={{ color: C.tx, fontWeight: 700, fontSize: 14 }}>{t}</div>
                  <div style={{ color: C.txS, fontSize: 12, marginTop: 4, lineHeight: 1.4 }}>{d}</div>
                </div>
                <input type="checkbox" checked={notifs[k]} onChange={() => setNotifs({ ...notifs, [k]: !notifs[k] })} style={{ width: 44, height: 22, accentColor: C.acc, cursor: "pointer" }} />
              </div>
            ))}
          </div>
          <Btn full onClick={() => { alert("Configuración de notificaciones guardada."); setMode("menu"); }}>Guardar configuración</Btn>
        </div>
      </div>
    );
  }
  // RENDER: Seguridad
  if (mode === "security") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {renderHeader("Seguridad", "Cambiar contraseña")}
        <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
          <form onSubmit={handlePasswordChange} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16 }}>
            <div style={{ color: C.tx, fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Cambiar tu clave de acceso</div>
            {passErr && <div style={{ color: C.err, background: `${C.err}15`, padding: "8px 12px", borderRadius: 8, fontSize: 11, marginBottom: 12 }}>{passErr}</div>}
            {passOk && <div style={{ color: C.ok, background: `${C.ok}15`, padding: "8px 12px", borderRadius: 8, fontSize: 11, marginBottom: 12 }}>{passOk}</div>}
            <Inp label="Nueva contraseña (Mínimo 6 caracteres)" type="password" value={passForm.newPass} onChange={e => setPassForm({ ...passForm, newPass: e.target.value })} required />
            <Inp label="Confirmar nueva contraseña" type="password" value={passForm.confirm} onChange={e => setPassForm({ ...passForm, confirm: e.target.value })} required />
            <div style={{ marginTop: 10 }}>
              <Btn full type="submit">Actualizar contraseña</Btn>
            </div>
          </form>
        </div>
      </div>
    );
  }
  return null;
};
export default ProfileScreen;
