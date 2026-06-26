import { useState, useEffect } from "react";
import { C, SENSORS, pesos } from "../constants";
import { Badge, Btn, Inp } from "../components/UI";
const AdminScreen = ({ setScreen }) => {
  const [tab, setTab] = useState("dash");
  const [selectedReport, setSelectedReport] = useState(null); // null | 'ocupacion' | 'financiero' | 'auditoria' | 'vehiculos'
  
  // Datos de Reportes
  const [repOcupacion, setRepOcupacion] = useState([]);
  const [repFinanciero, setRepFinanciero] = useState([]);
  const [repFinFiltros, setRepFinFiltros] = useState({ desde: "2026-06-01", hasta: "2026-06-30" });
  const [repAuditoria, setRepAuditoria] = useState([]);
  const [repVehiculos, setRepVehiculos] = useState([]);
  
  const [loadingRep, setLoadingRep] = useState(false);
  const totalSp  = SENSORS.reduce((s, x) => s + x.spaces, 0);
  const totalOcc = SENSORS.reduce((s, x) => s + x.occ, 0);
  const pct = Math.round((totalOcc / totalSp) * 100);
  // Efecto de carga para reportes
  useEffect(() => {
    if (selectedReport === "ocupacion") {
      fetchOcupacion();
    } else if (selectedReport === "financiero") {
      fetchFinanciero();
    } else if (selectedReport === "auditoria") {
      fetchAuditoria();
    } else if (selectedReport === "vehiculos") {
      fetchVehiculos();
    }
  }, [selectedReport]);
  const fetchOcupacion = async () => {
    setLoadingRep(true);
    try {
      const res = await fetch("http://localhost:4000/api/reportes/ocupacion");
      if (res.ok) {
        const data = await res.json();
        setRepOcupacion(data);
      }
    } catch (e) {
      console.error("Error cargando ocupacion", e);
    } finally {
      setLoadingRep(false);
    }
  };
  const fetchFinanciero = async () => {
    setLoadingRep(true);
    try {
      const res = await fetch(`http://localhost:4000/api/reportes/ingresos?desde=${repFinFiltros.desde}&hasta=${repFinFiltros.hasta}`);
      if (res.ok) {
        const data = await res.json();
        setRepFinanciero(data);
      }
    } catch (e) {
      console.error("Error cargando financiero", e);
    } finally {
      setLoadingRep(false);
    }
  };
  const fetchAuditoria = async () => {
    setLoadingRep(true);
    try {
      const res = await fetch("http://localhost:4000/api/auditoria");
      if (res.ok) {
        const data = await res.json();
        setRepAuditoria(data);
      }
    } catch (e) {
      console.error("Error cargando auditoría", e);
    } finally {
      setLoadingRep(false);
    }
  };
  const fetchVehiculos = async () => {
    setLoadingRep(true);
    try {
      const res = await fetch("http://localhost:4000/api/reportes/vehiculos");
      if (res.ok) {
        const data = await res.json();
        setRepVehiculos(data);
      }
    } catch (e) {
      console.error("Error cargando vehículos", e);
    } finally {
      setLoadingRep(false);
    }
  };
  // Cabecera común para sub-reportes
  const renderReportHeader = (title, subtitle) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 10 }}>
      <div onClick={() => setSelectedReport(null)} style={{ color: C.acc, cursor: "pointer", fontSize: 20, fontWeight: 900 }}>←</div>
      <div>
        <div style={{ color: C.tx, fontWeight: 800, fontSize: 15 }}>{title}</div>
        <div style={{ color: C.txS, fontSize: 11 }}>{subtitle}</div>
      </div>
    </div>
  );
  return (
    <div style={{ flex: 1, overflow: "auto" }}>
      {/* Header */}
      <div style={{ background: C.surf, padding: "20px 20px 0", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ color: C.tx, fontSize: 19, fontWeight: 900 }}>Panel de control</div>
          <Badge color={C.ok}>● En vivo</Badge>
        </div>
        <div style={{ display: "flex", gap: 3, background: C.card, borderRadius: 10, padding: 3, overflowX: "auto" }}>
          {[["dash", "📊 Dashboard"], ["sensors", "📡 IoT"], ["access", "🚦 Accesos"], ["reports", "📋 Reportes"]].map(([k, l]) => (
            <div key={k} onClick={() => { setTab(k); setSelectedReport(null); }} style={{
              flex: 1, textAlign: "center", padding: "8px 6px", borderRadius: 8, fontSize: 11,
              background: tab === k ? C.acc : "transparent",
              color: tab === k ? C.bg : C.txS,
              fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
            }}>{l}</div>
          ))}
        </div>
        <div style={{ height: 1 }} />
      </div>
      <div style={{ padding: 16 }}>
        {/* ── Dashboard ── */}
        {tab === "dash" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[
                ["Ocupación global", `${pct}%`,     C.warn],
                ["Espacios libres",  `${totalSp - totalOcc}`, C.ok],
                ["Ingresos hoy",     "$847.000",    C.acc],
                ["Reservas activas", "14",           C.info],
              ].map(([l, v, c]) => (
                <div key={l} style={{ background: C.card, borderRadius: 12, padding: "13px 14px", border: `1px solid ${C.border}` }}>
                  <div style={{ color: C.txS, fontSize: 11 }}>{l}</div>
                  <div style={{ color: c, fontSize: 24, fontWeight: 900, marginTop: 4 }}>{v}</div>
                </div>
              ))}
            </div>
            {/* IoT bar chart */}
            <div style={{ background: C.card, borderRadius: 12, padding: 14, border: `1px solid ${C.border}`, marginBottom: 14 }}>
              <div style={{ color: C.tx, fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Ocupación por zona (IoT)</div>
              {SENSORS.map((s) => (
                <div key={s.id} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ color: C.txS, fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 6, height: 6, borderRadius: 3, background: s.online ? C.ok : C.err, display: "inline-block" }} />
                      {s.zone}
                    </span>
                    <span style={{ color: C.tx, fontSize: 12, fontWeight: 700 }}>{s.occ}/{s.spaces}</span>
                  </div>
                  <div style={{ height: 5, background: C.border, borderRadius: 4 }}>
                    <div style={{ height: "100%", borderRadius: 4, width: `${Math.round((s.occ / s.spaces) * 100)}%`, background: s.occ / s.spaces > 0.8 ? C.err : s.occ / s.spaces > 0.5 ? C.warn : C.ok }} />
                  </div>
                </div>
              ))}
            </div>
            {/* Recent access log */}
            <div style={{ background: C.card, borderRadius: 12, padding: 14, border: `1px solid ${C.border}` }}>
              <div style={{ color: C.tx, fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Últimos accesos registrados</div>
              {[
                { plate: "ABC 123", time: "10:32", type: "Entrada", via: "QR" },
                { plate: "XYZ 789", time: "10:18", type: "Salida",  via: "Placa" },
                { plate: "DEF 456", time: "09:55", type: "Entrada", via: "QR" },
              ].map((a, i, arr) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, paddingBottom: i < arr.length - 1 ? 10 : 0, borderBottom: i < arr.length - 1 ? `1px solid ${C.border}` : "none", marginBottom: i < arr.length - 1 ? 10 : 0 }}>
                  <div style={{ width: 36, height: 36, background: `${a.type === "Entrada" ? C.ok : C.err}22`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                    {a.type === "Entrada" ? "↓" : "↑"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: C.tx, fontWeight: 700, fontSize: 13 }}>{a.plate}</div>
                    <div style={{ color: C.txS, fontSize: 11 }}>{a.type} · vía {a.via}</div>
                  </div>
                  <span style={{ color: C.txS, fontSize: 12 }}>{a.time}</span>
                </div>
              ))}
            </div>
          </>
        )}
        {/* ── Sensors (RQF007) ── */}
        {tab === "sensors" && (
          <>
            <div style={{ color: C.txS, fontSize: 12, marginBottom: 14 }}>Estado de sensores IoT · Sincronización automática cada 30 s</div>
            {SENSORS.map((s) => (
              <div key={s.id} style={{ background: C.card, borderRadius: 12, padding: 14, marginBottom: 10, border: `1px solid ${s.online ? C.border : C.err}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div>
                    <div style={{ color: C.tx, fontWeight: 700, fontSize: 14 }}>{s.zone}</div>
                    <div style={{ color: C.txS, fontSize: 11 }}>Sensor #{s.id}</div>
                  </div>
                  <Badge color={s.online ? C.ok : C.err}>{s.online ? "● En línea" : "⚠ Sin conexión"}</Badge>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: s.online ? 0 : 10 }}>
                  {[["Total", s.spaces, C.txS], ["Ocupados", s.occ, C.err], ["Libres", s.spaces - s.occ, C.ok]].map(([l, v, c]) => (
                    <div key={l} style={{ background: C.surf, borderRadius: 8, padding: "8px", textAlign: "center" }}>
                      <div style={{ color: C.txS, fontSize: 10 }}>{l}</div>
                      <div style={{ color: c, fontWeight: 800, fontSize: 18 }}>{v}</div>
                    </div>
                  ))}
                </div>
                {!s.online && (
                  <div style={{ padding: "8px 10px", background: `${C.err}15`, borderRadius: 8, color: C.err, fontSize: 11 }}>
                    ⚠ Operando en modo local — última sincronización: 08:45 am
                  </div>
                )}
              </div>
            ))}
          </>
        )}
        {/* ── Access control (RQF006) ── */}
        {tab === "access" && (
          <>
            <div style={{ color: C.txS, fontSize: 12, marginBottom: 14 }}>Control de acceso — RQF006</div>
            <div onClick={() => alert("Escáner QR activado (demo)")} style={{ background: C.card, borderRadius: 14, padding: 20, border: `2px dashed ${C.border}`, textAlign: "center", marginBottom: 14, cursor: "pointer" }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
              <div style={{ color: C.tx, fontWeight: 700 }}>Escanear código QR</div>
              <div style={{ color: C.txS, fontSize: 13, marginTop: 4 }}>Toca para activar la cámara del dispositivo</div>
            </div>
            <div style={{ background: C.card, borderRadius: 12, padding: 14, border: `1px solid ${C.border}`, marginBottom: 14 }}>
              <div style={{ color: C.tx, fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Validar por número de placa</div>
              <input placeholder="Ej: ABC 123" style={{ background: C.surf, border: `1px solid ${C.border}`, borderRadius: 10, color: C.tx, padding: "11px 14px", width: "100%", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", marginBottom: 10 }} />
              <Btn full>Validar placa</Btn>
            </div>
            <div style={{ background: C.card, borderRadius: 12, padding: 14, border: `1px solid ${C.border}` }}>
              <div style={{ color: C.tx, fontWeight: 700, marginBottom: 14, fontSize: 14 }}>Estadísticas del día</div>
              <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
                {[["Entradas", "23", C.ok], ["Salidas", "18", C.info], ["En sitio", "5", C.acc]].map(([l, v, c]) => (
                  <div key={l}>
                    <div style={{ color: c, fontSize: 26, fontWeight: 900 }}>{v}</div>
                    <div style={{ color: C.txS, fontSize: 12 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        {/* ── Reports (RQF008) ── */}
        {tab === "reports" && (
          <>
            {/* Lista Principal de Reportes */}
            {selectedReport === null && (
              <>
                <div style={{ color: C.txS, fontSize: 12, marginBottom: 14 }}>Reportes del sistema — RQF008</div>
                {[
                  ["📊", "Reporte de ocupación",  "Espacios por hora y franja horaria", "ocupacion"],
                  ["💰", "Reporte financiero",     "Ingresos por parqueadero y periodo", "financiero"],
                  ["👥", "Gestión de usuarios",    "Altas, bajas y modificaciones",      "usuarios"],
                  ["🔒", "Log de auditoría",       "Accesos y cambios del sistema",      "auditoria"],
                  ["🚗", "Reporte de vehículos",   "Placas registradas y frecuencia",    "vehiculos"],
                ].map(([ic, t, s, key]) => (
                  <div key={t} onClick={() => {
                    if (key === "usuarios") {
                      if (setScreen) setScreen("admin-users");
                    } else {
                      setSelectedReport(key);
                    }
                  }} style={{ background: C.card, borderRadius: 12, padding: "13px 16px", marginBottom: 8, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
                    <span style={{ fontSize: 22 }}>{ic}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: C.tx, fontWeight: 600, fontSize: 14 }}>{t}</div>
                      <div style={{ color: C.txS, fontSize: 12 }}>{s}</div>
                    </div>
                    <span style={{ color: C.acc, fontSize: 16 }}>→</span>
                  </div>
                ))}
              </>
            )}
            {/* SUB-REPORTE: Ocupación */}
            {selectedReport === "ocupacion" && (
              <div>
                {renderReportHeader("Reporte de ocupación", "Estado físico en vivo por sede")}
                {loadingRep ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>Cargando datos...</div>
                ) : repOcupacion.length === 0 ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>Sin registros de espacios.</div>
                ) : (
                  repOcupacion.map(r => (
                    <div key={r.parqueadero} style={{ background: C.card, borderRadius: 12, padding: 14, border: `1px solid ${C.border}`, marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span style={{ color: C.tx, fontWeight: 700, fontSize: 13 }}>{r.parqueadero}</span>
                        <Badge color={C.warn}>{r.total} celdas</Badge>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 12 }}>
                        {[["Libres", r.disponibles, C.ok], ["Ocupados", r.ocupados, C.err], ["Reservados", r.reservados, C.info]].map(([lbl, val, col]) => (
                          <div key={lbl} style={{ background: C.surf, padding: 8, borderRadius: 8, textAlign: "center" }}>
                            <div style={{ color: C.txS, fontSize: 9 }}>{lbl}</div>
                            <div style={{ color: col, fontWeight: 800, fontSize: 14, marginTop: 2 }}>{val}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ height: 6, background: C.border, borderRadius: 4, overflow: "hidden", display: "flex" }}>
                        <div style={{ height: "100%", width: `${Math.round((r.ocupados / r.total) * 100)}%`, background: C.err }} />
                        <div style={{ height: "100%", width: `${Math.round((r.reservados / r.total) * 100)}%`, background: C.info }} />
                        <div style={{ height: "100%", width: `${Math.round((r.disponibles / r.total) * 100)}%`, background: C.ok }} />
                      </div>
                      <div style={{ color: C.txS, fontSize: 10, textAlign: "right", marginTop: 6 }}>
                        Ocupación: {Math.round(((r.ocupados + r.reservados) / r.total) * 100)}%
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
            {/* SUB-REPORTE: Financiero */}
            {selectedReport === "financiero" && (
              <div>
                {renderReportHeader("Reporte Financiero", "Ingresos percibidos por reservas")}
                <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, marginBottom: 16 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <Inp label="Desde" type="date" value={repFinFiltros.desde} onChange={e => setRepFinFiltros({ ...repFinFiltros, desde: e.target.value })} />
                    <Inp label="Hasta" type="date" value={repFinFiltros.hasta} onChange={e => setRepFinFiltros({ ...repFinFiltros, hasta: e.target.value })} />
                  </div>
                  <Btn full onClick={fetchFinanciero}>Generar Reporte</Btn>
                </div>
                {loadingRep ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>Cargando reporte...</div>
                ) : repFinanciero.length === 0 ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>No hay cobros aprobados en este rango.</div>
                ) : (
                  <div>
                    {repFinanciero.map(f => (
                      <div key={f.parqueadero} style={{ background: C.card, borderRadius: 12, border: `1px solid ${C.border}`, padding: "12px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ color: C.tx, fontWeight: 700, fontSize: 13 }}>{f.parqueadero}</div>
                          <div style={{ color: C.txS, fontSize: 11, marginTop: 2 }}>{f.total_reservas} reservas aprobadas</div>
                        </div>
                        <div style={{ color: C.acc, fontWeight: 900, fontSize: 15 }}>
                          {pesos(Number(f.ingresos_totales))}
                        </div>
                      </div>
                    ))}
                    <div style={{ background: `${C.acc}15`, border: `1px dashed ${C.acc}50`, borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", marginTop: 12 }}>
                      <span style={{ color: C.tx, fontWeight: 700 }}>Total Recaudado</span>
                      <span style={{ color: C.acc, fontWeight: 900, fontSize: 16 }}>
                        {pesos(repFinanciero.reduce((sum, item) => sum + Number(item.ingresos_totales), 0))}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* SUB-REPORTE: Log de Auditoría */}
            {selectedReport === "auditoria" && (
              <div>
                {renderReportHeader("Log de auditoría", "Historial de transacciones de base de datos")}
                {loadingRep ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>Cargando logs...</div>
                ) : repAuditoria.length === 0 ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>Sin registros en el log.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {repAuditoria.map(a => {
                      const getActColor = (act) => {
                        if (act.includes("CREAR") || act.includes("REGISTRAR")) return C.ok;
                        if (act.includes("INICIAR") || act.includes("LOGIN")) return C.info;
                        return C.warn;
                      };
                      return (
                        <div key={a.id} style={{ background: C.card, borderRadius: 12, padding: "10px 12px", border: `1px solid ${C.border}`, fontSize: 12 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                            <Badge color={getActColor(a.accion)}>{a.accion}</Badge>
                            <span style={{ color: C.txS, fontSize: 10 }}>{a.fecha_hora.slice(11, 19)} · {a.fecha_hora.slice(0, 10)}</span>
                          </div>
                          <div style={{ color: C.tx, fontWeight: 600 }}>IP: {a.direccion_ip}</div>
                          <div style={{ color: C.txS, fontSize: 11, marginTop: 4 }}>
                            Usuario: <span style={{ color: C.tx }}>{a.usuario || "Sistema / Anónimo"}</span>
                          </div>
                          <div style={{ color: C.txS, fontSize: 11, marginTop: 2 }}>
                            Tabla: <span style={{ color: C.tx }}>{a.tabla_afectada}</span> {a.registro_id && `(ID: ${a.registro_id})`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {/* SUB-REPORTE: Reporte de Vehículos */}
            {selectedReport === "vehiculos" && (
              <div>
                {renderReportHeader("Reporte de vehículos", "Placas y frecuencia física de ingreso")}
                {loadingRep ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>Cargando reporte...</div>
                ) : repVehiculos.length === 0 ? (
                  <div style={{ color: C.txS, textAlign: "center", marginTop: 20 }}>No hay vehículos con accesos registrados.</div>
                ) : (
                  repVehiculos.map(v => (
                    <div key={v.placa} style={{ background: C.card, borderRadius: 12, border: `1px solid ${C.border}`, padding: "12px 14px", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {/* Placa estilo colombiana */}
                          <div style={{ background: "#f5d442", color: "black", padding: "2px 6px", borderRadius: 4, fontWeight: 800, fontSize: 12, border: "1px solid black", letterSpacing: 0.5 }}>
                            {v.placa}
                          </div>
                          <span style={{ color: C.tx, fontWeight: 600, fontSize: 13 }}>{v.marca} {v.modelo}</span>
                        </div>
                        <div style={{ color: C.txS, fontSize: 11, marginTop: 4 }}>
                          Conductor: <span style={{ color: C.tx }}>{v.owner}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: C.txS, fontSize: 9 }}>ACCESOS</div>
                        <div style={{ background: `${C.info}22`, color: C.info, width: 28, height: 28, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, margin: "2px auto 0" }}>
                          {v.frecuencia_accesos}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
export default AdminScreen;
