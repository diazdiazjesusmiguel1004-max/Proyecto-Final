require("dotenv").config();
const app = require("../src/app");
const { conectarDB } = require("../src/config/db");
const { inicializarStore } = require("../src/utils/fileStorage");

let listo = false;

module.exports = async (req, res) => {
  if (!listo) {
    await inicializarStore();
    await conectarDB();
    listo = true;
  }
  return app(req, res);
};
