const router = require("express").Router();
const {
  registrar,
  login,
  logout,
  perfil,
  oauthLogin,
} = require("../controllers/auth.controller");
const { verificarToken } = require("../middlewares/auth");
const { validarRegistro } = require("../middlewares/validar");

router.post("/registro", validarRegistro, registrar);
router.post("/login", login);
router.post("/oauth", oauthLogin);
router.post("/logout", logout);
router.get("/perfil", verificarToken, perfil);

module.exports = router;
