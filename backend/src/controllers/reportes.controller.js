const fs = require("fs");
const zlib = require("zlib");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");
const Producto = require("../models/Producto");
const { isMongoConnected } = require("../config/db");
const { leerStore } = require("../utils/fileStorage");
const { storeEvents, logFile } = require("../events/storeEvents");

// Exportacion de catalogo CSV mediante Streams + pipeline() + zlib.createGzip() (Sesion 03)
async function exportarProductosCSV(req, res, next) {
  try {
    const comprimir = req.query.gzip === "true";

    let productos;
    if (isMongoConnected()) {
      productos = await Producto.find().lean();
    } else {
      const store = await leerStore();
      productos = store.productos;
    }

    async function* generarLineasCSV() {
      yield "ID,SKU,Nombre,Categoria,Precio_PEN,Stock,Destacado\n";
      for (const p of productos) {
        const nombreSeguro = `"${String(p.nombre).replace(/"/g, '""')}"`;
        yield `${p._id},${p.sku},${nombreSeguro},${p.categoria},${p.precio},${p.stock},${p.destacado}\n`;
      }
    }

    const readable = Readable.from(generarLineasCSV());
    storeEvents.emit("reporte:exportado", {
      formato: comprimir ? "csv.gz" : "csv",
      registros: productos.length,
      solicitadoPor: req.usuario?.email || "sistema",
    });

    if (comprimir) {
      res.setHeader("Content-Type", "application/gzip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="techstore-catalogo.csv.gz"'
      );
      await pipeline(readable, zlib.createGzip(), res);
    } else {
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="techstore-catalogo.csv"'
      );
      await pipeline(readable, res);
    }
  } catch (err) {
    next(err);
  }
}

// Lectura y descarga del log de eventos mediante fs.createReadStream (Sesion 03)
async function descargarLogEventos(req, res, next) {
  try {
    if (!fs.existsSync(logFile)) {
      fs.mkdirSync(require("path").dirname(logFile), { recursive: true });
      const lineaInicial = JSON.stringify({
        fecha: new Date().toISOString(),
        tipo: "sistema:log_inicializado",
        detalle: { solicitadoPor: req.usuario?.email || "admin" },
      });
      fs.writeFileSync(logFile, lineaInicial + "\n", "utf8");
    }
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="eventos.log"');

    const stream = fs.createReadStream(logFile, "utf8");
    await pipeline(stream, res);
  } catch (err) {
    next(err);
  }
}

module.exports = { exportarProductosCSV, descargarLogEventos };
