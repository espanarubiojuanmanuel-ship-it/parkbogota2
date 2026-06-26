import { C } from "../constants";

const Nav = ({ screen, setScreen, isAdmin }) => {
  const items = isAdmin
    ? [["admin", "Dashboard", "⊞"], ["sensors", "Sensores", "◈"], ["admin-users", "Usuarios", "◎"]]
    : [["home", "Inicio", "⊞"], ["my-res", "Mis Reservas", "◫"], ["profile", "Perfil", "◎"]];

  return (
    <div style={{
      display: "flex", background: C.surf,
      borderTop: `1px solid ${C.border}`,
      padding: "8px 0 12px", flexShrink: 0,
    }}>
      {items.map(([s, l, ic]) => {
        const active = screen === s
          || (s === "admin" && ["access", "reports"].includes(screen));
        return (
          <div key={s} onClick={() => setScreen(s)} style={{
            flex: 1, textAlign: "center", cursor: "pointer", padding: "2px 0",
            color: active ? C.acc : C.txS, transition: "color 0.15s",
          }}>
            <div style={{ fontSize: 20 }}>{ic}</div>
            <div style={{ fontSize: 10, marginTop: 2, fontWeight: active ? 700 : 400 }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

export default Nav;
