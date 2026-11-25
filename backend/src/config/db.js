const mongoose = require("mongoose");

let mongoConectado = false;

async function conectarDB() {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.trim() === "") {
    console.log(
      "[DB] MONGO_URI no configurada. Usando almacenamiento local asincrono (data/store.json)."
    );
    mongoConectado = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    mongoConectado = true;
    console.log("[DB] Conectado exitosamente a MongoDB Atlas con Mongoose.");
    return true;
  } catch (error) {
    console.error("[DB] Error al conectar con MongoDB:", error.message);
    console.log("[DB] Activando modo respaldo local asincrono (data/store.json).");
    mongoConectado = false;
    return false;
  }
}

function isMongoConnected() {
  return mongoConectado && mongoose.connection.readyState === 1;
}

module.exports = { conectarDB, isMongoConnected };
