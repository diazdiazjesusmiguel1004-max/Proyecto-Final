const Producto = require("../models/Producto");
const { isMongoConnected } = require("../config/db");
const { leerStore, guardarStore, generarId } = require("../utils/fileStorage");
const { storeEvents } = require("../events/storeEvents");

function crearSlug(texto) {
  return String(texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function listarProductos(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const skip = (page - 1) * limit;
    const { categoria, q, destacado } = req.query;

    if (isMongoConnected()) {
      const filtro = {};
      if (categoria && categoria !== "Todas") filtro.categoria = categoria;
      if (destacado === "true") filtro.destacado = true;
      if (q) {
        filtro.$or = [
          { nombre: { $regex: q, $options: "i" } },
          { descripcion: { $regex: q, $options: "i" } },
          { sku: { $regex: q, $options: "i" } },
        ];
      }

      const [total, datos] = await Promise.all([
        Producto.countDocuments(filtro),
        Producto.find(filtro).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ]);

      return res.json({
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
        datos,
      });
    }

    const store = await leerStore();
    let lista = [...store.productos];
    if (categoria && categoria !== "Todas") {
      lista = lista.filter(
        (p) => p.categoria.toLowerCase() === String(categoria).toLowerCase()
      );
    }
    if (destacado === "true") {
      lista = lista.filter((p) => p.destacado);
    }
    if (q) {
      const term = String(q).toLowerCase();
      lista = lista.filter(
        (p) =>
          p.nombre.toLowerCase().includes(term) ||
          p.descripcion.toLowerCase().includes(term) ||
          (p.sku && p.sku.toLowerCase().includes(term))
      );
    }

    const total = lista.length;
    const datos = lista.slice(skip, skip + limit);

    return res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      datos,
    });
  } catch (err) {
    next(err);
  }
}

async function obtenerProducto(req, res, next) {
  try {
    const { id } = req.params;
    let producto;

    if (isMongoConnected()) {
      producto = await Producto.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined }, { slug: id }].filter(
          (c) => Object.values(c)[0] !== undefined
        ),
      }).lean();
    } else {
      const store = await leerStore();
      producto = store.productos.find((p) => p._id === id || p.slug === id);
    }

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    return res.json(producto);
  } catch (err) {
    next(err);
  }
}

async function crearProducto(req, res, next) {
  try {
    const {
      nombre,
      descripcion = "Producto de alta calidad disponible en TechStore.",
      precio,
      categoria,
      stock = 10,
      sku,
      imagen = "/images/teclado.svg",
      destacado = false,
      especificaciones = [],
    } = req.body;

    const slug = `${crearSlug(nombre)}-${Date.now().toString(36).slice(-4)}`;
    const skuFinal = sku || `TS-${categoria.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const payload = {
      nombre: nombre.trim(),
      slug,
      descripcion,
      precio: Number(precio),
      categoria,
      stock: Number(stock),
      sku: skuFinal,
      imagen,
      destacado: Boolean(destacado),
      especificaciones: Array.isArray(especificaciones)
        ? especificaciones
        : String(especificaciones)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
    };

    if (isMongoConnected()) {
      const nuevo = await Producto.create(payload);
      storeEvents.emit("producto:creado", { id: nuevo._id, nombre: nuevo.nombre });
      return res.status(201).json(nuevo);
    }

    const store = await leerStore();
    const now = new Date().toISOString();
    const nuevo = {
      _id: generarId("prod"),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    store.productos.unshift(nuevo);
    await guardarStore(store);

    storeEvents.emit("producto:creado", { id: nuevo._id, nombre: nuevo.nombre });
    return res.status(201).json(nuevo);
  } catch (err) {
    next(err);
  }
}

async function actualizarProducto(req, res, next) {
  try {
    const { id } = req.params;
    const cambios = { ...req.body };
    if (cambios.precio !== undefined) cambios.precio = Number(cambios.precio);
    if (cambios.stock !== undefined) cambios.stock = Number(cambios.stock);

    if (isMongoConnected()) {
      const actualizado = await Producto.findByIdAndUpdate(id, cambios, {
        new: true,
        runValidators: true,
      }).lean();
      if (!actualizado) {
        return res.status(404).json({ error: "Producto no encontrado" });
      }
      return res.json(actualizado);
    }

    const store = await leerStore();
    const idx = store.productos.findIndex((p) => p._id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    store.productos[idx] = {
      ...store.productos[idx],
      ...cambios,
      updatedAt: new Date().toISOString(),
    };
    await guardarStore(store);
    return res.json(store.productos[idx]);
  } catch (err) {
    next(err);
  }
}

async function eliminarProducto(req, res, next) {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const eliminado = await Producto.findByIdAndDelete(id);
      if (!eliminado) {
        return res.status(404).json({ error: "Producto no encontrado" });
      }
      return res.status(204).end();
    }

    const store = await leerStore();
    const idx = store.productos.findIndex((p) => p._id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    store.productos.splice(idx, 1);
    await guardarStore(store);
    return res.status(204).end();
  } catch (err) {
    next(err);
  }
}

async function subirImagenProducto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Debes adjuntar un archivo de imagen" });
    }
    const rutaPublica = `/uploads/${req.file.filename}`;
    const { id } = req.params;

    if (id && id !== "nuevo") {
      if (isMongoConnected()) {
        await Producto.findByIdAndUpdate(id, { imagen: rutaPublica });
      } else {
        const store = await leerStore();
        const prod = store.productos.find((p) => p._id === id);
        if (prod) {
          prod.imagen = rutaPublica;
          prod.updatedAt = new Date().toISOString();
          await guardarStore(store);
        }
      }
    }

    return res.status(201).json({
      mensaje: "Imagen subida correctamente",
      imagen: rutaPublica,
      archivo: req.file.filename,
      tamanoBytes: req.file.size,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  subirImagenProducto,
};
