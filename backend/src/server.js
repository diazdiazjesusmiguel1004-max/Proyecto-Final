require("dotenv").config();
const app = require("./app");
const { conectarDB, isMongoConnected } = require("./config/db");
const { inicializarStore, PRODUCTOS_INICIALES } = require("./utils/fileStorage");
const Usuario = require("./models/Usuario");
const Producto = require("./models/Producto");
const bcrypt = require("bcrypt");

const PORT = process.env.PORT || 4000;

async function poblarMongoSiVacio() {
  if (!isMongoConnected()) return;
  const totalProductos = await Producto.countDocuments();
  if (totalProductos === 0) {
    const sinId = PRODUCTOS_INICIALES.map(({ _id, ...rest }) => rest);
    await Producto.insertMany(sinId);
    console.log("[Seed] Catalogo inicial insertado en MongoDB.");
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
      },
      {
        nombre: "Estudiante Tecsup",
        email: "cliente@techstore.pe",
        clave: clienteHash,
        rol: "usuario",
      },
    ]);
    console.log("[Seed] Usuarios demo creados en MongoDB.");
  }
}

async function iniciar() {
  await inicializarStore();
  await conectarDB();
  await poblarMongoSiVacio();

  app.listen(PORT, () => {
    console.log(`[TechStore API] Servidor escuchando en http://localhost:${PORT}`);
  });
}

iniciar();
