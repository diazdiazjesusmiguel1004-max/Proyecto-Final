// Middleware centralizado de errores con 4 parametros (Sesiones 04 y 05)
function errorHandler(err, req, res, next) {
  console.error("[Error]", err.message);

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Identificador con formato invalido" });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: "Ya existe un registro con ese dato unico" });
  }

  const codigo = err.status || 500;
  return res.status(codigo).json({
    error: err.message || "Error interno del servidor",
  });
}

module.exports = { errorHandler };
