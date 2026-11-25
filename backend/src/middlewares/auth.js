const jwt = require("jsonwebtoken");

// Middleware de autenticacion JWT (Sesion 07)
function verificarToken(req, res, next) {
  const cab = req.headers.authorization;
  if (!cab || !cab.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Falta el token de autorizacion" });
  }

  try {
    const token = cab.split(" ")[1];
    const secret = process.env.JWT_SECRET || "techstore-dev-secret";
    req.usuario = jwt.verify(token, secret);
    next();
  } catch {
    return res.status(401).json({ error: "Token invalido o expirado" });
  }
}

module.exports = { verificarToken };
