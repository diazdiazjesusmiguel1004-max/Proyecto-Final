const router = require("express").Router();
const {
  listarPedidos,
  crearPedido,
  actualizarEstadoPedido,
} = require("../controllers/pedidos.controller");
const { verificarToken } = require("../middlewares/auth");
const { verificarRol } = require("../middlewares/roles");

router.get("/", verificarToken, listarPedidos);
router.post("/", verificarToken, crearPedido);
router.patch("/:id/estado", verificarToken, verificarRol("admin"), actualizarEstadoPedido);

module.exports = router;
