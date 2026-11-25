const router = require("express").Router();
const {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  subirImagenProducto,
} = require("../controllers/productos.controller");
const { verificarToken } = require("../middlewares/auth");
const { verificarRol } = require("../middlewares/roles");
const { validarProducto } = require("../middlewares/validar");
const { upload } = require("../middlewares/upload");

// Rutas publicas (GET)
router.get("/", listarProductos);
router.get("/:id", obtenerProducto);

// Rutas protegidas solo para rol admin (POST, PUT, PATCH, DELETE + subida de imagen)
router.post("/", verificarToken, verificarRol("admin"), validarProducto, crearProducto);
router.put("/:id", verificarToken, verificarRol("admin"), validarProducto, actualizarProducto);
router.patch("/:id", verificarToken, verificarRol("admin"), validarProducto, actualizarProducto);
router.delete("/:id", verificarToken, verificarRol("admin"), eliminarProducto);
router.post(
  "/:id/imagen",
  verificarToken,
  verificarRol("admin"),
  upload.single("imagen"),
  subirImagenProducto
);

module.exports = router;
