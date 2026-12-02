require("dotenv").config();
const bcrypt = require("bcrypt");
const app = require("../src/app");
const { conectarDB, isMongoConnected } = require("../src/config/db");
const { inicializarStore, PRODUCTOS_INICIALES } = require("../src/utils/fileStorage");
const Usuario = require("../src/models/Usuario");
const Producto = require("../src/models/Producto");

let listo = false;

async function poblarMongoSiVacio() {
  if (!isMongoConnected()) return;
  const totalProductos = await Producto.countDocuments();
  if (totalProductos === 0) {
    const sinId = PRODUCTOS_INICIALES.map(({ _id, ...rest }) => rest);
    await Producto.insertMany(sinId);
  }
  const existeAdmin = await Usuario.findOne({ email: "admin@techstore.pe" }).lean();
  if (!existeAdmin) {
    const adminHash = await bcrypt.hash("Admin123!", 10);
    const clienteHash = await bcrypt.hash("Cliente123!", 10);
    await Usuario.create([
      {
        nombre: "Administrador TechStore",
        email: "admin@techstore.pe",
        clave: adminHash,
        rol: "admin",
        proveedor: "local",
      },
      {
        nombre: "Estudiante Tecsup",
        email: "cliente@techstore.pe",
        clave: clienteHash,
        rol: "usuario",
        proveedor: "local",
      },
    ]);
  }
}

module.exports = async (req, res) => {
  if (!listo) {
    await inicializarStore();
    await conectarDB();
    await poblarMongoSiVacio();
    listo = true;
  }
  return app(req, res);
};
