const router = require("express").Router();
const { estadoSistema } = require("../controllers/sistema.controller");

router.get("/estado", estadoSistema);

module.exports = router;
