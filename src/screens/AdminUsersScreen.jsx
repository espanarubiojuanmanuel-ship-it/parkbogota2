import { useState, useEffect } from "react";
import { C } from "../constants";
import { Badge, Btn, Inp } from "../components/UI";
const AdminUsersScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Modales
  const [showModal, setShowModal] = useState(false); // false | 'create' | 'edit'
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ nombre: "", email: "", password: "", rol: "Conductor" });
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  useEffect(() => {
    loadUsers();
  }, []);
  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/usuarios");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error("Error cargando usuarios", e);
    } finally {
      setLoading(false);
    }
  };
  const toggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === "activo" ? "inactivo" : "activo";
    try {
      const res = await fetch(`http://localhost:4000/api/usuarios/${id}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nextStatus })
      });
      if (res.ok) {
        loadUsers();
      }
    } catch (e) {
      console.error("Error al cambiar estado", e);
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este usuario definitivamente de la base de datos?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/usuarios/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        loadUsers();
      }
    } catch (e) {
      console.error("Error al eliminar usuario", e);
    }
  };
  const handleOpenCreate = () => {
    setFormData({ nombre: "", email: "", password: "", rol: "Conductor" });
    setErr("");
    setOk("");
    setShowModal("create");
  };
  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({ nombre: user.nombre, email: user.email, password: "", rol: user.rol });
    setErr("");
    setOk("");
    setShowModal("edit");
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");
    if (showModal === "create") {
      if (!formData.password || formData.password.length < 6) {
        setErr("La contraseña debe tener al menos 6 caracteres.");
        return;
      }
      try {
        const res = await fetch("http://localhost:4000/api/usuarios", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        if (res.ok) {
          setOk("Usuario creado correctamente.");
          setTimeout(() => {
            setShowModal(false);
            loadUsers();
          }, 1000);
        } else {
          setErr(data.error || "Error al crear usuario.");
        }
      } catch (err) {
        setErr("Error al conectar con la API.");
      }
    } else if (showModal === "edit") {
      try {
        const res = await fetch(`http://localhost:4000/api/usuarios/${selectedUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: formData.nombre,
            email: formData.email,
            rol: formData.rol
          })
        });
        const data = await res.json();
        if (res.ok) {
          setOk("Usuario actualizado correctamente.");
          setTimeout(() => {
            setShowModal(false);
            loadUsers();
          }, 1000);
        } else {
          setErr(data.error || "Error al actualizar usuario.");
        }
      } catch (err) {
        setErr("Error al conectar con la API.");
      }
    }
  };
  return (
    <div style={{ flex: 1, overflow: "auto", padding: 20, position: "relative" }}>
      <div style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ color: C.tx, fontSize: 16, fontWeight: 800 }}>Usuarios del sistema</div>
          <div style={{ color: C.txS, fontSize: 12, marginTop: 2 }}>RQF002 — Gestión de usuarios (Base de datos real)</div>
        </div>
        <Btn small onClick={handleOpenCreate}>+ Nuevo usuario</Btn>
      </div>
      {loading ? (
        <div style={{ textAlign: "center", color: C.txS, marginTop: 40 }}>Cargando usuarios...</div>
      ) : users.length === 0 ? (
        <div style={{ textAlign: "center", color: C.txS, marginTop: 40 }}>No hay usuarios registrados en la base de datos.</div>
      ) : (
        users.map((u) => (
          <div key={u.id} style={{ background: C.card, borderRadius: 12, padding: "13px 16px", marginBottom: 10, border: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: `${C.acc}22`, display: "flex", alignItems: "center", justifyContent: "center", color: C.acc, fontWeight: 900, fontSize: 16, flexShrink: 0 }}>
                {u.nombre ? u.nombre[0].toUpperCase() : "U"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: C.tx, fontWeight: 700, fontSize: 14 }}>{u.nombre}</div>
                <div style={{ color: C.txS, fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</div>
                <div style={{ marginTop: 4, display: "flex", gap: 6 }}>
                  <Badge color={C.info}>{u.rol}</Badge>
                  <Badge color={u.estado === "activo" ? C.ok : C.err}>
                    {u.estado === "activo" ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
                <Btn small outline onClick={() => toggleStatus(u.id, u.estado)}>
                  {u.estado === "activo" ? "Inactivar" : "Activar"}
                </Btn>
                <div style={{ display: "flex", gap: 4 }}>
                  <Btn small outline onClick={() => handleOpenEdit(u)}>Editar</Btn>
                  <button onClick={() => handleDelete(u.id)} style={{ background: "transparent", border: `1px solid ${C.err}33`, color: C.err, borderRadius: 8, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
      {/* MODAL CREAR / EDITAR */}
      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, width: "100%", maxWidth: 360, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, alignItems: "center" }}>
              <div style={{ color: C.tx, fontWeight: 800, fontSize: 16 }}>
                {showModal === "create" ? "Crear nuevo usuario" : "Editar usuario"}
              </div>
              <div onClick={() => setShowModal(false)} style={{ color: C.txS, cursor: "pointer", fontSize: 18, fontWeight: 900 }}>✕</div>
            </div>
            <form onSubmit={handleSubmit}>
              {err && <div style={{ color: C.err, background: `${C.err}15`, padding: "8px 12px", borderRadius: 8, fontSize: 11, marginBottom: 12 }}>{err}</div>}
              {ok && <div style={{ color: C.ok, background: `${C.ok}15`, padding: "8px 12px", borderRadius: 8, fontSize: 11, marginBottom: 12 }}>{ok}</div>}
              <Inp label="Nombre Completo" placeholder="Ej: Juan Pérez" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
              <Inp label="Correo electrónico" type="email" placeholder="ejemplo@correo.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              {showModal === "create" && (
                <Inp label="Contraseña (Mínimo 6 caracteres)" type="password" placeholder="••••••" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
              )}
              <div style={{ marginBottom: 20 }}>
                <label style={{ color: C.txS, fontSize: 12, display: "block", marginBottom: 5 }}>Rol del sistema</label>
                <select value={formData.rol} onChange={e => setFormData({ ...formData, rol: e.target.value })} style={{ width: "100%", background: C.surf, border: `1px solid ${C.border}`, color: C.tx, borderRadius: 10, padding: 12, outline: "none", fontSize: 14, fontFamily: "inherit" }}>
                  <option value="Conductor">Conductor / Cliente</option>
                  <option value="Operador">Operador de Parqueadero</option>
                  <option value="Administrador">Administrador de Sistema</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Btn full type="submit">Guardar</Btn>
                <Btn outline full onClick={() => setShowModal(false)}>Cancelar</Btn>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminUsersScreen;