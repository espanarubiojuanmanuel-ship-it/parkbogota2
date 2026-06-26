import { useState } from "react";
import { C } from "./constants";
import Nav from "./components/Nav";
import LoginScreen     from "./screens/LoginScreen";
import HomeScreen      from "./screens/HomeScreen";
import DetailScreen    from "./screens/DetailScreen";
import ReserveScreen   from "./screens/ReserveScreen";
import MyResScreen     from "./screens/MyResScreen";
import ProfileScreen   from "./screens/ProfileScreen";
import AdminScreen     from "./screens/AdminScreen";
import AdminUsersScreen from "./screens/AdminUsersScreen";
const PARKINGS_DEFAULT = { id:1, name:"Parqueadero La Candelaria", addr:"Cra 7 #14-23, La Candelaria", price:4500, total:40, avail:12 };
export default function App() {
  const [screen,      setScreen]      = useState("login");
  const [user,        setUser]        = useState(null);
  const [role,        setRole]        = useState(null);
  const [parking,     setParking]     = useState(null);
  const [space,       setSpace]       = useState(null);
  const [reservation, setReservation] = useState(null);
  const isAdminRole = (r) => {
    const rl = r?.toLowerCase();
    return rl === "admin" || rl === "administrador" || rl === "operador";
  };
  const login = (u, r) => { 
    setUser(u); 
    setRole(r); 
    setScreen(isAdminRole(r) ? "admin" : "home"); 
  };
  const logout = () => { setUser(null); setRole(null); setScreen("login"); };
  const renderScreen = () => {
    switch (screen) {
      case "login":       return <LoginScreen onLogin={login} />;
      case "home":        return <HomeScreen user={user} setScreen={setScreen} setParking={setParking} />;
      case "detail":      return <DetailScreen parking={parking || PARKINGS_DEFAULT} setScreen={setScreen} setSpace={setSpace} />;
      case "reserve":     return <ReserveScreen parking={parking} space={space} setScreen={setScreen} setReservation={setReservation} />;
      case "my-res":      return <MyResScreen reservation={reservation} setScreen={setScreen} />;
      case "profile":     return <ProfileScreen user={user} onLogout={logout} />;
      case "admin":
      case "sensors":
      case "access":
      case "reports":     return <AdminScreen setScreen={setScreen} />;
      case "admin-users": return <AdminUsersScreen />;
      default:            return isAdminRole(role) ? <AdminScreen setScreen={setScreen} /> : <HomeScreen user={user} setScreen={setScreen} setParking={setParking} />;
    }
  };
  return (
    <div style={{
      maxWidth: 420,
      margin: "0 auto",
      background: C.bg,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      color: C.tx,
    }}>
      {renderScreen()}
      {user && <Nav screen={screen} setScreen={setScreen} isAdmin={isAdminRole(role)} />}
    </div>
  );
}



