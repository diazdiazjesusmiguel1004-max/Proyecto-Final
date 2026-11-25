// Middleware personalizado de registro de peticiones (Sesion 04)
function requestLogger(req, res, next) {
  const inicio = Date.now();
  res.on("finish", () => {
    const duracion = Date.now() - inicio;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duracion}ms)`
    );
  });
  next();
}

module.exports = { requestLogger };
