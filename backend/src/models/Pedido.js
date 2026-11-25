const { Schema, model } = require("mongoose");

const itemPedidoSchema = new Schema(
  {
    productoId: { type: String, required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true },
    cantidad: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const pedidoSchema = new Schema(
  {
    usuarioId: { type: String, required: true, index: true },
    usuarioNombre: { type: String, required: true },
    usuarioEmail: { type: String, required: true },
    items: { type: [itemPedidoSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    estado: {
      type: String,
      enum: ["pendiente", "confirmado", "enviado", "entregado", "cancelado"],
      default: "confirmado",
    },
    direccion: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = model("Pedido", pedidoSchema);
