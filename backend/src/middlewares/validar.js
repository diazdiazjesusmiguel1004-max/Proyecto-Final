// Middleware de validacion de entrada para API RESTful (Sesion 05)
function validarProducto(req, res, next) {
  const { nombre, precio, categoria } = req.body;
  const esCreacion = req.method === "POST";

  if (esCreacion) {
    if (!nombre || String(nombre).trim().length < 2) {
      return res.status(400).json({ error: "El nombre del producto es obligatorio" });
    }
    if (precio === undefined || Number.isNaN(Number(precio)) || Number(precio) < 0) {
      return res.status(400).json({ error: "El precio debe ser un numero mayor o igual a 0" });
    }
    if (!categoria) {
      return res.status(400).json({ error: "La categoria es obligatoria" });
    }
  } else if (precio !== undefined && (Number.isNaN(Number(precio)) || Number(precio) < 0)) {
    return res.status(400).json({ error: "El precio debe ser un numero valido" });
  }

  next();
}

function validarRegistro(req, res, next) {
  const { nombre, email, clave } = req.body;
  if (!nombre || String(nombre).trim().length < 2) {
    return res.status(400).json({ error: "El nombre es obligatorio" });
  }
  if (!email || !String(email).includes("@")) {
    return res.status(400).json({ error: "Ingresa un correo electronico valido" });
  }
  if (!clave || String(clave).length < 6) {
    return res.status(400).json({ error: "La contrasena debe tener al menos 6 caracteres" });
  }
  next();
}

module.exports = { validarProducto, validarRegistro };
