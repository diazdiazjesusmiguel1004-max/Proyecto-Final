const { Schema, model } = require("mongoose");

const productoSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    descripcion: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    categoria: {
      type: String,
      required: true,
      enum: ["Perifericos", "Monitores", "Audio", "Componentes", "Accesorios"],
      index: true,
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, required: true, trim: true },
    imagen: { type: String, default: "/images/teclado.svg" },
    destacado: { type: Boolean, default: false },
    especificaciones: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = model("Producto", productoSchema);
