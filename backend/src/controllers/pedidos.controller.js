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

    if (isMongoConnected()) {
      const itemsVerificados = [];
      let totalReal = 0;

      // Validar existencia, stock suficiente y precio real en MongoDB Atlas
      for (const item of items) {
        const prodId = String(item.productoId || item._id || "");
        const cantidad = Math.max(1, Math.floor(Number(item.cantidad) || 0));
        if (!prodId.match(/^[0-9a-fA-F]{24}$/)) {
          return res.status(400).json({ error: `Producto invalido en el carrito: ${item.nombre || prodId}` });
        }

        const prod = await Producto.findById(prodId);
        if (!prod) {
          return res.status(404).json({ error: `Producto no encontrado: ${item.nombre || prodId}` });
        }
        if (prod.stock < cantidad) {
          return res.status(400).json({
            error: `Stock insuficiente para "${prod.nombre}" (disponibles: ${prod.stock})`,
          });
        }

        itemsVerificados.push({
          productoId: String(prod._id),
          nombre: prod.nombre,
          precio: prod.precio,
          cantidad,
        });
        totalReal += prod.precio * cantidad;
      }

      const nuevo = await Pedido.create({
        usuarioId: req.usuario.id,
        usuarioNombre: req.usuario.nombre,
        usuarioEmail: req.usuario.email,
        items: itemsVerificados,
        total: Number(totalReal.toFixed(2)),
        estado: "confirmado",
        direccion: direccion.trim(),
      });

      for (const item of itemsVerificados) {
        await Producto.findByIdAndUpdate(item.productoId, {
          $inc: { stock: -item.cantidad },
        });
      }

      storeEvents.emit("pedido:creado", {
        id: nuevo._id,
        usuario: req.usuario.email,
        total: nuevo.total,
      });
      return res.status(201).json(nuevo);
    }

    // Modo respaldo local JSON con validacion real de precio y stock
    const store = await leerStore();
    const itemsVerificados = [];
    let totalReal = 0;

    for (const item of items) {
      const prodId = String(item.productoId || item._id || "");
      const cantidad = Math.max(1, Math.floor(Number(item.cantidad) || 0));
      const prod = store.productos.find((p) => p._id === prodId);
      if (!prod) {
        return res.status(404).json({ error: `Producto no encontrado: ${item.nombre || prodId}` });
      }
      if (prod.stock < cantidad) {
        return res.status(400).json({
          error: `Stock insuficiente para "${prod.nombre}" (disponibles: ${prod.stock})`,
        });
      }
      itemsVerificados.push({
        productoId: prod._id,
        nombre: prod.nombre,
        precio: prod.precio,
        cantidad,
      });
      totalReal += prod.precio * cantidad;
    }

    for (const item of itemsVerificados) {
      const prod = store.productos.find((p) => p._id === item.productoId);
      if (prod) prod.stock -= item.cantidad;
    }

    const now = new Date().toISOString();
    const nuevo = {
      _id: generarId("ped"),
      usuarioId: req.usuario.id,
      usuarioNombre: req.usuario.nombre,
      usuarioEmail: req.usuario.email,
      items: itemsVerificados,
      total: Number(totalReal.toFixed(2)),
      estado: "confirmado",
      direccion: direccion.trim(),
      createdAt: now,
      updatedAt: now,
    };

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
