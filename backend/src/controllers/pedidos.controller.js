const Pedido = require("../models/Pedido");
const Producto = require("../models/Producto");
const { isMongoConnected } = require("../config/db");
const { leerStore, guardarStore, generarId } = require("../utils/fileStorage");
const { storeEvents } = require("../events/storeEvents");

async function listarPedidos(req, res, next) {
  try {
    const esAdmin = req.usuario.rol === "admin";

    if (isMongoConnected()) {
      const filtro = esAdmin ? {} : { usuarioId: req.usuario.id };
      const datos = await Pedido.find(filtro).sort({ createdAt: -1 }).lean();
      return res.json({ total: datos.length, datos });
    }

    const store = await leerStore();
    const datos = esAdmin
      ? store.pedidos
      : store.pedidos.filter((p) => p.usuarioId === req.usuario.id);
    return res.json({ total: datos.length, datos });
  } catch (err) {
    next(err);
  }
}

async function crearPedido(req, res, next) {
  try {
    const { items, direccion } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "El pedido debe incluir al menos un producto" });
    }
    if (!direccion || String(direccion).trim().length < 5) {
      return res.status(400).json({ error: "Ingresa una direccion de entrega valida" });
    }

    const total = items.reduce(
      (acc, item) => acc + Number(item.precio) * Number(item.cantidad),
      0
    );

    const payload = {
      usuarioId: req.usuario.id,
      usuarioNombre: req.usuario.nombre,
      usuarioEmail: req.usuario.email,
      items: items.map((i) => ({
        productoId: i.productoId || i._id,
        nombre: i.nombre,
        precio: Number(i.precio),
        cantidad: Number(i.cantidad),
      })),
      total: Number(total.toFixed(2)),
      estado: "confirmado",
      direccion: direccion.trim(),
    };

    if (isMongoConnected()) {
      const nuevo = await Pedido.create(payload);
      // Descontar stock
      for (const item of payload.items) {
        if (item.productoId.match(/^[0-9a-fA-F]{24}$/)) {
          await Producto.findByIdAndUpdate(item.productoId, {
            $inc: { stock: -item.cantidad },
          });
        }
      }
      storeEvents.emit("pedido:creado", {
        id: nuevo._id,
        usuario: req.usuario.email,
        total: nuevo.total,
      });
      return res.status(201).json(nuevo);
    }

    const store = await leerStore();
    const now = new Date().toISOString();
    const nuevo = {
      _id: generarId("ped"),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };

    for (const item of payload.items) {
      const prod = store.productos.find((p) => p._id === item.productoId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.cantidad);
      }
    }

    store.pedidos.unshift(nuevo);
    await guardarStore(store);

    storeEvents.emit("pedido:creado", {
      id: nuevo._id,
      usuario: req.usuario.email,
      total: nuevo.total,
    });
    return res.status(201).json(nuevo);
  } catch (err) {
    next(err);
  }
}

async function actualizarEstadoPedido(req, res, next) {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const validos = ["pendiente", "confirmado", "enviado", "entregado", "cancelado"];
    if (!validos.includes(estado)) {
      return res.status(400).json({ error: "Estado de pedido no valido" });
    }

    if (isMongoConnected()) {
      const actualizado = await Pedido.findByIdAndUpdate(
        id,
        { estado },
        { new: true }
      ).lean();
      if (!actualizado) {
        return res.status(404).json({ error: "Pedido no encontrado" });
      }
      return res.json(actualizado);
    }

    const store = await leerStore();
    const ped = store.pedidos.find((p) => p._id === id);
    if (!ped) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }
    ped.estado = estado;
    ped.updatedAt = new Date().toISOString();
    await guardarStore(store);
    return res.json(ped);
  } catch (err) {
    next(err);
  }
}

module.exports = { listarPedidos, crearPedido, actualizarEstadoPedido };
