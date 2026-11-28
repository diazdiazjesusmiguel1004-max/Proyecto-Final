const { Schema, model } = require("mongoose");

// Modelo Mongoose con timestamps y select: false en clave (Sesiones 06 y 07)
const usuarioSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    clave: { type: String, required: false, select: false, default: null },
    proveedor: {
      type: String,
      enum: ["local", "google", "github"],
      default: "local",
    },
    avatar: { type: String, default: "" },
    rol: {
      type: String,
      enum: ["usuario", "admin"],
      default: "usuario",
    },
    activo: { type: Boolean, default: true },
    refreshToken: { type: String, select: false, default: null },
  },
  { timestamps: true }
);

module.exports = model("Usuario", usuarioSchema);
