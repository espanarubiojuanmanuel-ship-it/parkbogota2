# ParkBogotá 🅿️

Sistema inteligente de gestión de parqueaderos para Bogotá.  
App móvil web construida con **React 18**.

---

## Requisitos previos

- [Node.js](https://nodejs.org/) v16 o superior
- npm v8 o superior (viene incluido con Node.js)

---

## Instalación y ejecución

```bash
# 1. Entra a la carpeta del proyecto
cd parkbogota

# 2. Instala las dependencias
npm install

# 3. Inicia el servidor de desarrollo
npm start
```

La app abrirá automáticamente en `http://localhost:3000`

---

## Cuentas de demo

| Rol     | Correo                 | Contraseña |
|---------|------------------------|------------|
| Cliente | cualquier@email.com    | 123456     |
| Admin   | admin@parking.co       | admin123   |

---

## Estructura del proyecto

```
parkbogota/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── UI.jsx          # Botones, inputs, badges reutilizables
│   │   ├── Nav.jsx         # Barra de navegación inferior
│   │   ├── MapView.jsx     # Mapa SVG de parqueaderos
│   │   └── QR.jsx          # Generador de código QR
│   ├── screens/
│   │   ├── LoginScreen.jsx      # RQF001 — Autenticación
│   │   ├── HomeScreen.jsx       # RQF003 — Listado y mapa
│   │   ├── DetailScreen.jsx     # RQF003 — Selección de espacio
│   │   ├── ReserveScreen.jsx    # RQF004 + RQF005 — Reserva y pago
│   │   ├── MyResScreen.jsx      # RQF006 — QR de acceso
│   │   ├── ProfileScreen.jsx    # Perfil de usuario
│   │   ├── AdminScreen.jsx      # RQF007 + RQF008 — IoT y reportes
│   │   └── AdminUsersScreen.jsx # RQF002 — Gestión de usuarios
│   ├── constants.js        # Colores, datos de ejemplo, utilidades
│   ├── App.jsx             # Enrutador principal
│   └── index.js            # Punto de entrada
└── package.json
```

---

## Requisitos funcionales implementados

| ID      | Descripción                                | Pantalla(s)                  |
|---------|--------------------------------------------|------------------------------|
| RQF001  | Autenticación de usuarios                  | LoginScreen                  |
| RQF002  | Gestión de usuarios                        | AdminUsersScreen             |
| RQF003  | Gestión de parqueaderos y espacios         | HomeScreen, DetailScreen     |
| RQF004  | Reserva de espacio                         | ReserveScreen (paso 1)       |
| RQF005  | Pago de reserva                            | ReserveScreen (paso 2)       |
| RQF006  | Control de acceso con QR                   | MyResScreen, AdminScreen     |
| RQF007  | Monitoreo de ocupación IoT                 | AdminScreen → Sensores       |
| RQF008  | Reportes                                   | AdminScreen → Reportes       |

---

## Build para producción

```bash
npm run build
```

Genera la carpeta `build/` lista para desplegar en cualquier servidor web estático.
