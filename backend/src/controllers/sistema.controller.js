const os = require("os");
const { isMongoConnected } = require("../config/db");

// Uso de modulos nativos (os, process) para monitoreo (Sesiones 02 y 08)
function estadoSistema(req, res) {
  const mem = process.memoryUsage();
  res.json({
    servicio: "TechStore API v1",
    estado: "operativo",
    entorno: process.env.NODE_ENV || "development",
    baseDeDatos: isMongoConnected() ? "MongoDB Atlas (Mongoose)" : "JSON Local Asincrono (Respaldo)",
    sistema: {
      plataforma: os.platform(),
      arquitectura: os.arch(),
      nodeVersion: process.version,
      cpus: os.cpus().length,
      uptimeSegundos: Math.floor(process.uptime()),
      memoriaHeapMB: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
    },
    fecha: new Date().toISOString(),
  });
}

module.exports = { estadoSistema };
