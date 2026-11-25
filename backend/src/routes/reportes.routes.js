const router = require("express").Router();
const {
  exportarProductosCSV,
  descargarLogEventos,
} = require("../controllers/reportes.controller");
const { verificarToken } = require("../middlewares/auth");
const { verificarRol } = require("../middlewares/roles");

// Exportacion por streams (CSV normal o comprimido con gzip) - Sesion 03 + 07
router.get("/productos/csv", verificarToken, verificarRol("admin"), exportarProductosCSV);
router.get("/eventos/log", verificarToken, verificarRol("admin"), descargarLogEventos);

module.exports = router;
