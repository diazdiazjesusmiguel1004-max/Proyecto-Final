// Patron fabrica de middlewares para autorizacion por roles (Sesion 07)
function verificarRol(...permitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ error: "No autenticado" });
    }
    if (!permitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        error: "Sin permiso: requiere rol " + permitidos.join(" o "),
      });
    }
    next();
  };
}

module.exports = { verificarRol };
