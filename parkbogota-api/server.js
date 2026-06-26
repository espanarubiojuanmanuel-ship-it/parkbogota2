const express = require("express");
const mysql   = require("mysql2");
const cors    = require("cors");

const app  = express();
app.use(cors());
app.use(express.json());

// ── Conexión a MySQL ─────────────────────────────────────────────────────────
const db = mysql.createConnection({
  host:     "localhost",
  user:     "root",
  password: "1234",          // XAMPP por defecto no tiene contraseña
  database: "parkbogota",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Error conectando a MySQL:", err.message);
    return;
  }
  console.log("✅ Conectado a MySQL correctamente");
});

// ════════════════════════════════════════════════════════════════════════════
// USUARIOS — RQF001 y RQF002
// ════════════════════════════════════════════════════════════════════════════

// Login
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const sql = `
    SELECT u.id, u.nombre, u.email, r.nombre AS rol 
    FROM usuarios u 
    JOIN roles r ON u.rol_id = r.id 
    WHERE u.email = ? AND u.password = ? AND u.estado = 'activo'
  `;
  db.query(sql, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(401).json({ error: "Credenciales inválidas o usuario inactivo" });
    const user = results[0];
    res.json({ id: user.id, nombre: user.nombre, email: user.email, rol: user.rol });
  });
});

// Obtener todos los usuarios
app.get("/api/usuarios", (req, res) => {
  const sql = `
    SELECT u.id, u.nombre, u.email, r.nombre AS rol, u.estado, u.created_at 
    FROM usuarios u 
    JOIN roles r ON u.rol_id = r.id
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Crear usuario
app.post("/api/usuarios", (req, res) => {
  const { nombre, email, password, rol } = req.body;
  const targetRol = rol || "Conductor";
  const sql = `
    INSERT INTO usuarios (nombre, email, password, rol_id) 
    VALUES (?, ?, ?, (SELECT id FROM roles WHERE LOWER(nombre) = LOWER(?) OR (LOWER(?) = 'cliente' AND nombre = 'Conductor') LIMIT 1))
  `;
  db.query(sql, [nombre, email, password, targetRol, targetRol], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, mensaje: "Usuario creado correctamente" });
  });
});

// Actualizar estado de usuario (activar / inactivar)
app.put("/api/usuarios/:id/estado", (req, res) => {
  const { estado } = req.body;
  db.query("UPDATE usuarios SET estado = ? WHERE id = ?", [estado, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: "Estado actualizado" });
  });
});

// Editar usuario
app.put("/api/usuarios/:id", (req, res) => {
  const { nombre, email, rol } = req.body;
  const sql = `
    UPDATE usuarios 
    SET nombre = ?, email = ?, 
        rol_id = (SELECT id FROM roles WHERE LOWER(nombre) = LOWER(?) OR (LOWER(?) = 'cliente' AND nombre = 'Conductor') LIMIT 1) 
    WHERE id = ?
  `;
  db.query(sql, [nombre, email, rol, rol, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: "Usuario actualizado" });
  });
});

// ════════════════════════════════════════════════════════════════════════════
// PARQUEADEROS — RQF003
// ════════════════════════════════════════════════════════════════════════════

// Obtener todos los parqueaderos
app.get("/api/parqueaderos", (req, res) => {
  const sql = `
    SELECT p.*,
      COUNT(e.id) AS total_espacios,
      SUM(CASE WHEN e.estado = 'disponible' THEN 1 ELSE 0 END) AS espacios_disponibles
    FROM parqueaderos p
    LEFT JOIN espacios e ON e.parqueadero_id = p.id
    GROUP BY p.id
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Crear parqueadero
app.post("/api/parqueaderos", (req, res) => {
  const { nombre, direccion, total_espacios, precio_hora } = req.body;
  const sql = "INSERT INTO parqueaderos (nombre, direccion, total_espacios, precio_hora) VALUES (?, ?, ?, ?)";
  db.query(sql, [nombre, direccion, total_espacios, precio_hora], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    // Crear los espacios automáticamente
    const espacios = Array.from({ length: total_espacios }, (_, i) => [
      result.insertId,
      `A${String(i + 1).padStart(2, "0")}`,
      "disponible",
    ]);
    db.query("INSERT INTO espacios (parqueadero_id, codigo, estado) VALUES ?", [espacios], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ id: result.insertId, mensaje: "Parqueadero y espacios creados" });
    });
  });
});

// ════════════════════════════════════════════════════════════════════════════
// ESPACIOS — RQF003 y RQF007
// ════════════════════════════════════════════════════════════════════════════

// Obtener espacios de un parqueadero
app.get("/api/parqueaderos/:id/espacios", (req, res) => {
  db.query("SELECT * FROM espacios WHERE parqueadero_id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Actualizar estado de un espacio (sensor IoT — RQF007)
app.put("/api/espacios/:id/estado", (req, res) => {
  const { estado } = req.body; // disponible | ocupado | reservado
  db.query("UPDATE espacios SET estado = ? WHERE id = ?", [estado, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: "Estado del espacio actualizado" });
  });
});

// ════════════════════════════════════════════════════════════════════════════
// RESERVAS — RQF004, RQF005 y RQF006
// ════════════════════════════════════════════════════════════════════════════

// Crear reserva
app.post("/api/reservas", (req, res) => {
  const { usuario_id, espacio_id, vehiculo_id, fecha, hora_entrada, hora_salida, total, metodo_pago } = req.body;
  const codigo_qr = `PKB-${Date.now()}`;
  
  db.beginTransaction((errTx) => {
    if (errTx) return res.status(500).json({ error: errTx.message });
    
    // 1. Insertar en reservas
    const sqlRes = `
      INSERT INTO reservas (usuario_id, espacio_id, vehiculo_id, fecha, hora_entrada, hora_salida, total, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'activa')
    `;
    db.query(sqlRes, [usuario_id, espacio_id, vehiculo_id || null, fecha, hora_entrada, hora_salida, total], (errRes, resultRes) => {
      if (errRes) {
        return db.rollback(() => res.status(500).json({ error: errRes.message }));
      }
      
      const reserva_id = resultRes.insertId;
      
      // 2. Insertar en codigos_qr (vence en 2 horas)
      const sqlQR = `
        INSERT INTO codigos_qr (reserva_id, codigo, estado, fecha_expiracion)
        VALUES (?, ?, 'activo', DATE_ADD(NOW(), INTERVAL 2 HOUR))
      `;
      db.query(sqlQR, [reserva_id, codigo_qr], (errQR) => {
        if (errQR) {
          return db.rollback(() => res.status(500).json({ error: errQR.message }));
        }
        
        // 3. Insertar en pagos
        const sqlPago = `
          INSERT INTO pagos (reserva_id, monto, metodo_pago, estado, transaccion_id, fecha_pago)
          VALUES (?, ?, ?, 'aprobado', ?, NOW())
        `;
        const transaccion_id = `TXN-${Date.now()}`;
        db.query(sqlPago, [reserva_id, total, metodo_pago || 'tarjeta_credito', transaccion_id], (errPago) => {
          if (errPago) {
            return db.rollback(() => res.status(500).json({ error: errPago.message }));
          }
          
          // 4. Actualizar estado del espacio a 'reservado'
          db.query("UPDATE espacios SET estado = 'reservado' WHERE id = ?", [espacio_id], (errEsp) => {
            if (errEsp) {
              return db.rollback(() => res.status(500).json({ error: errEsp.message }));
            }
            
            db.commit((errCommit) => {
              if (errCommit) {
                return db.rollback(() => res.status(500).json({ error: errCommit.message }));
              }
              res.json({ id: reserva_id, codigo_qr, mensaje: "Reserva creada correctamente" });
            });
          });
        });
      });
    });
  });
});

// Obtener reservas de un usuario
app.get("/api/reservas/usuario/:id", (req, res) => {
  const sql = `
    SELECT r.*, e.codigo AS espacio, p.nombre AS parqueadero, q.codigo AS codigo_qr
    FROM reservas r
    JOIN espacios e ON e.id = r.espacio_id
    JOIN parqueaderos p ON p.id = e.parqueadero_id
    LEFT JOIN codigos_qr q ON q.reserva_id = r.id
    WHERE r.usuario_id = ?
    ORDER BY r.created_at DESC
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Validar acceso por QR — RQF006
app.get("/api/acceso/qr/:codigo", (req, res) => {
  const sql = `
    SELECT r.*, u.nombre AS usuario, e.codigo AS espacio, p.nombre AS parqueadero, q.codigo AS codigo_qr
    FROM codigos_qr q
    JOIN reservas r ON q.reserva_id = r.id
    JOIN usuarios u ON u.id = r.usuario_id
    JOIN espacios e ON e.id = r.espacio_id
    JOIN parqueaderos p ON p.id = e.parqueadero_id
    WHERE q.codigo = ? AND r.estado = 'activa' AND q.estado = 'activo'
  `;
  db.query(sql, [req.params.codigo], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: "QR inválido o reserva vencida" });
    res.json({ valido: true, reserva: results[0] });
  });
});

// Registrar entrada o salida — RQF006
app.post("/api/acceso/registro", (req, res) => {
  const { reserva_id, tipo } = req.body; // tipo: 'entrada' | 'salida'
  
  db.beginTransaction((errTx) => {
    if (errTx) return res.status(500).json({ error: errTx.message });
    
    // 1. Obtener datos de la reserva
    db.query("SELECT espacio_id, vehiculo_id FROM reservas WHERE id = ?", [reserva_id], (errRes, results) => {
      if (errRes || results.length === 0) {
        return db.rollback(() => res.status(500).json({ error: errRes ? errRes.message : "Reserva no encontrada" }));
      }
      const { espacio_id, vehiculo_id } = results[0];
      
      // 2. Registrar el acceso
      const sqlAccess = "INSERT INTO accesos (reserva_id, vehiculo_id, tipo, hora, metodo_acceso) VALUES (?, ?, ?, NOW(), 'qr')";
      db.query(sqlAccess, [reserva_id, vehiculo_id, tipo], (errAcc) => {
        if (errAcc) {
          return db.rollback(() => res.status(500).json({ error: errAcc.message }));
        }
        
        // 3. Actualizar estados según el tipo de acceso
        if (tipo === "entrada") {
          db.query("UPDATE espacios SET estado = 'ocupado' WHERE id = ?", [espacio_id], (errEsp) => {
            if (errEsp) {
              return db.rollback(() => res.status(500).json({ error: errEsp.message }));
            }
            db.commit((errC) => {
              if (errC) return db.rollback(() => res.status(500).json({ error: errC.message }));
              res.json({ mensaje: "entrada registrada correctamente" });
            });
          });
        } else if (tipo === "salida") {
          db.query("UPDATE espacios SET estado = 'disponible' WHERE id = ?", [espacio_id], (errEsp) => {
            if (errEsp) {
              return db.rollback(() => res.status(500).json({ error: errEsp.message }));
            }
            db.query("UPDATE reservas SET estado = 'completada' WHERE id = ?", [reserva_id], (errResUpd) => {
              if (errResUpd) {
                return db.rollback(() => res.status(500).json({ error: errResUpd.message }));
              }
              db.query("UPDATE codigos_qr SET estado = 'usado' WHERE reserva_id = ?", [reserva_id], (errQrUpd) => {
                if (errQrUpd) {
                  return db.rollback(() => res.status(500).json({ error: errQrUpd.message }));
                }
                db.commit((errC) => {
                  if (errC) return db.rollback(() => res.status(500).json({ error: errC.message }));
                  res.json({ mensaje: "salida registrada correctamente" });
                });
              });
            });
          });
        } else {
          db.rollback(() => res.status(400).json({ error: "Tipo de acceso inválido" }));
        }
      });
    });
  });
});

// ════════════════════════════════════════════════════════════════════════════
// REPORTES — RQF008
// ════════════════════════════════════════════════════════════════════════════

// Reporte de ocupación por parqueadero
app.get("/api/reportes/ocupacion", (req, res) => {
  const sql = `
    SELECT p.nombre AS parqueadero,
      COUNT(e.id) AS total,
      SUM(CASE WHEN e.estado = 'ocupado'    THEN 1 ELSE 0 END) AS ocupados,
      SUM(CASE WHEN e.estado = 'disponible' THEN 1 ELSE 0 END) AS disponibles,
      SUM(CASE WHEN e.estado = 'reservado'  THEN 1 ELSE 0 END) AS reservados
    FROM parqueaderos p
    JOIN espacios e ON e.parqueadero_id = p.id
    GROUP BY p.id
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Reporte financiero por periodo
app.get("/api/reportes/ingresos", (req, res) => {
  const { desde, hasta } = req.query;
  const sql = `
    SELECT p.nombre AS parqueadero,
      COUNT(DISTINCT r.id) AS total_reservas,
      COALESCE(SUM(pg.monto), 0) AS ingresos_totales
    FROM parqueaderos p
    JOIN espacios e ON p.id = e.parqueadero_id
    JOIN reservas r ON e.id = r.espacio_id
    LEFT JOIN pagos pg ON r.id = pg.reserva_id AND pg.estado = 'aprobado'
    WHERE r.fecha BETWEEN ? AND ?
    GROUP BY p.id
  `;
  db.query(sql, [desde || "2024-01-01", hasta || "2099-12-31"], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// VEHÍCULOS Y SEGURIDAD — PERFIL
// ════════════════════════════════════════════════════════════════════════════

// Obtener vehículos de un usuario
app.get("/api/usuarios/:id/vehiculos", (req, res) => {
  const sql = "SELECT * FROM vehiculos WHERE conductor_id = ?";
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Agregar vehículo
app.post("/api/vehiculos", (req, res) => {
  const { conductor_id, placa, marca, modelo, color, tipo } = req.body;
  const sql = "INSERT INTO vehiculos (conductor_id, placa, marca, modelo, color, tipo) VALUES (?, ?, ?, ?, ?, ?)";
  db.query(sql, [conductor_id, placa, marca || "", modelo || "", color || "", tipo || "carro"], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, mensaje: "Vehículo registrado correctamente" });
  });
});

// Eliminar vehículo
app.delete("/api/vehiculos/:id", (req, res) => {
  const sql = "DELETE FROM vehiculos WHERE id = ?";
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: "Vehículo eliminado correctamente" });
  });
});

// Cambiar contraseña de usuario
app.put("/api/usuarios/:id/password", (req, res) => {
  const { password } = req.body;
  const sql = "UPDATE usuarios SET password = ? WHERE id = ?";
  db.query(sql, [password, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: "Contraseña actualizada correctamente" });
  });
});

// Obtener registros de auditoría
app.get("/api/auditoria", (req, res) => {
  const sql = `
    SELECT a.*, u.nombre AS usuario 
    FROM auditoria a 
    LEFT JOIN usuarios u ON a.usuario_id = u.id 
    ORDER BY a.fecha_hora DESC 
    LIMIT 50
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Reporte de vehículos y frecuencia de uso
app.get("/api/reportes/vehiculos", (req, res) => {
  const sql = `
    SELECT v.placa, v.marca, v.modelo, v.tipo, u.nombre AS owner, COUNT(a.id) AS frecuencia_accesos 
    FROM vehiculos v 
    JOIN usuarios u ON v.conductor_id = u.id 
    LEFT JOIN accesos a ON a.vehiculo_id = v.id 
    GROUP BY v.id 
    ORDER BY frecuencia_accesos DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Eliminar usuario
app.delete("/api/usuarios/:id", (req, res) => {
  const sql = "DELETE FROM usuarios WHERE id = ?";
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: "Usuario eliminado correctamente" });
  });
});

// ════════════════════════════════════════════════════════════════════════════
// INICIAR SERVIDOR
// ════════════════════════════════════════════════════════════════════════════

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ParkBogotá corriendo en http://localhost:${PORT}`);
  console.log(`📋 Endpoints disponibles:`);
  console.log(`   POST   /api/login`);
  console.log(`   GET    /api/usuarios`);
  console.log(`   POST   /api/usuarios`);
  console.log(`   DELETE /api/usuarios/:id`);
  console.log(`   GET    /api/parqueaderos`);
  console.log(`   POST   /api/parqueaderos`);
  console.log(`   GET    /api/parqueaderos/:id/espacios`);
  console.log(`   POST   /api/reservas`);
  console.log(`   GET    /api/reservas/usuario/:id`);
  console.log(`   GET    /api/acceso/qr/:codigo`);
  console.log(`   GET    /api/reportes/ocupacion`);
  console.log(`   GET    /api/reportes/ingresos`);
  console.log(`   GET    /api/usuarios/:id/vehiculos`);
  console.log(`   POST   /api/vehiculos`);
  console.log(`   DELETE /api/vehiculos/:id`);
  console.log(`   PUT    /api/usuarios/:id/password`);
  console.log(`   GET    /api/auditoria`);
  console.log(`   GET    /api/reportes/vehiculos`);
});