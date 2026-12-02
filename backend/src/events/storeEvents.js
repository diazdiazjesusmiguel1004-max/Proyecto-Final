const { EventEmitter } = require("events");
const fs = require("fs/promises");
const path = require("path");
const os = require("os");

// Modulo nativo events (Sesiones 01 y 02) + fs/promises (Sesion 03)
class StoreEventEmitter extends EventEmitter {}
const storeEvents = new StoreEventEmitter();

const logsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "techstore-logs")
  : path.join(__dirname, "..", "..", "logs");
const logFile = path.join(logsDir, "eventos.log");

async function registrarEvento(tipo, detalle) {
  try {
    await fs.mkdir(logsDir, { recursive: true });
    const linea = JSON.stringify({
      fecha: new Date().toISOString(),
      tipo,
      detalle,
    });
    await fs.appendFile(logFile, linea + "\n", "utf8");
  } catch (err) {
    console.error("[Events] No se pudo escribir en eventos.log:", err.message);
  }
}

storeEvents.on("usuario:registrado", (data) => {
  registrarEvento("usuario:registrado", data);
});

storeEvents.on("producto:creado", (data) => {
  registrarEvento("producto:creado", data);
});

storeEvents.on("pedido:creado", (data) => {
  registrarEvento("pedido:creado", data);
});

storeEvents.on("reporte:exportado", (data) => {
  registrarEvento("reporte:exportado", data);
});

module.exports = { storeEvents, logFile };
