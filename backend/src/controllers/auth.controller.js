const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");
const { isMongoConnected } = require("../config/db");
const { leerStore, guardarStore, generarId } = require("../utils/fileStorage");
const { storeEvents } = require("../events/storeEvents");

const JWT_SECRET = () => process.env.JWT_SECRET || "techstore-dev-secret";
const JWT_REFRESH_SECRET = () =>
  process.env.JWT_REFRESH_SECRET || "techstore-dev-refresh-secret";

function emitirTokens(usuario) {
  const payload = {
    id: String(usuario._id),
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };
  const token = jwt.sign(payload, JWT_SECRET(), { expiresIn: "1h" });
  const refreshToken = jwt.sign({ id: payload.id }, JWT_REFRESH_SECRET(), {
    expiresIn: "7d",
  });
  return { token, refreshToken, payload };
}

async function registrar(req, res, next) {
  try {
    const { nombre, email, clave } = req.body;
    const emailNorm = String(email).trim().toLowerCase();
    const hash = await bcrypt.hash(clave, 10);

    if (isMongoConnected()) {
      const existe = await Usuario.findOne({ email: emailNorm }).lean();
      if (existe) {
        return res.status(409).json({ error: "Ya existe una cuenta con ese correo" });
      }
      const nuevo = await Usuario.create({
        nombre: nombre.trim(),
        email: emailNorm,
        clave: hash,
        rol: "usuario",
      });
      const { token, refreshToken, payload } = emitirTokens(nuevo);
      nuevo.refreshToken = refreshToken;
      await nuevo.save();

      storeEvents.emit("usuario:registrado", { id: payload.id, email: payload.email });
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return res.status(201).json({ token, usuario: payload });
    }

    // Respaldo local asincrono en JSON
    const store = await leerStore();
    if (store.usuarios.some((u) => u.email === emailNorm)) {
      return res.status(409).json({ error: "Ya existe una cuenta con ese correo" });
    }
    const now = new Date().toISOString();
    const nuevo = {
      _id: generarId("usr"),
      nombre: nombre.trim(),
      email: emailNorm,
      clave: hash,
      rol: "usuario",
      activo: true,
      createdAt: now,
      updatedAt: now,
    };
    const { token, refreshToken, payload } = emitirTokens(nuevo);
    nuevo.refreshToken = refreshToken;
    store.usuarios.push(nuevo);
    await guardarStore(store);

    storeEvents.emit("usuario:registrado", { id: payload.id, email: payload.email });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(201).json({ token, usuario: payload });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, clave } = req.body;
    if (!email || !clave) {
      return res.status(400).json({ error: "Correo y contrasena obligatorios" });
    }
    const emailNorm = String(email).trim().toLowerCase();

    let usuario;
    if (isMongoConnected()) {
      usuario = await Usuario.findOne({ email: emailNorm }).select("+clave");
    } else {
      const store = await leerStore();
      usuario = store.usuarios.find((u) => u.email === emailNorm);
    }

    const ok = usuario && (await bcrypt.compare(clave, usuario.clave));
    if (!ok) {
      // Mensaje generico para no dar pistas (Sesion 07)
      return res.status(401).json({ error: "Credenciales invalidas" });
    }

    const { token, refreshToken, payload } = emitirTokens(usuario);

    if (isMongoConnected()) {
      usuario.refreshToken = refreshToken;
      await usuario.save();
    } else {
      const store = await leerStore();
      const idx = store.usuarios.findIndex((u) => u._id === usuario._id);
      if (idx !== -1) {
        store.usuarios[idx].refreshToken = refreshToken;
        await guardarStore(store);
      }
    }

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ token, usuario: payload });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const rt = req.cookies?.refreshToken;
    if (rt) {
      if (isMongoConnected()) {
        await Usuario.updateOne({ refreshToken: rt }, { $set: { refreshToken: null } });
      } else {
        const store = await leerStore();
        const u = store.usuarios.find((x) => x.refreshToken === rt);
        if (u) {
          u.refreshToken = null;
          await guardarStore(store);
        }
      }
    }
    res.clearCookie("refreshToken");
    return res.json({ mensaje: "Sesion cerrada correctamente" });
  } catch (err) {
    next(err);
  }
}

async function perfil(req, res) {
  return res.json({ usuario: req.usuario });
}

// Sincroniza usuarios de Google/GitHub OAuth con MongoDB y emite JWT (Sesiones 06, 07 y 13)
async function oauthLogin(req, res, next) {
  try {
    const expectedSecret =
      process.env.OAUTH_SYNC_SECRET || "techstore-oauth-sync-secret-2026";
    if (req.headers["x-oauth-secret"] !== expectedSecret) {
      return res.status(401).json({ error: "No autorizado para sincronizacion OAuth" });
    }

    const { nombre, email, proveedor = "google", avatar = "" } = req.body;
    if (!email) {
      return res.status(400).json({ error: "El correo de OAuth es obligatorio" });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const nombreFinal = String(nombre || emailNorm.split("@")[0]).trim();

    if (isMongoConnected()) {
      let usuario = await Usuario.findOne({ email: emailNorm });
      if (!usuario) {
        usuario = await Usuario.create({
          nombre: nombreFinal,
          email: emailNorm,
          proveedor,
          avatar,
          rol: "usuario",
        });
        storeEvents.emit("usuario:registrado", {
          id: String(usuario._id),
          email: usuario.email,
          proveedor,
        });
      } else {
        usuario.nombre = nombreFinal;
        if (avatar) usuario.avatar = avatar;
        if (usuario.proveedor === "local") usuario.proveedor = proveedor;
        await usuario.save();
      }

      const { token, payload } = emitirTokens(usuario);
      return res.json({ token, usuario: payload });
    }

    const store = await leerStore();
    let usuario = store.usuarios.find((u) => u.email === emailNorm);
    const now = new Date().toISOString();
    if (!usuario) {
      usuario = {
        _id: generarId("usr"),
        nombre: nombreFinal,
        email: emailNorm,
        clave: null,
        proveedor,
        avatar,
        rol: "usuario",
        activo: true,
        createdAt: now,
        updatedAt: now,
      };
      store.usuarios.push(usuario);
      await guardarStore(store);
      storeEvents.emit("usuario:registrado", {
        id: usuario._id,
        email: usuario.email,
        proveedor,
      });
    } else {
      usuario.nombre = nombreFinal;
      if (avatar) usuario.avatar = avatar;
      usuario.updatedAt = now;
      await guardarStore(store);
    }

    const { token, payload } = emitirTokens(usuario);
    return res.json({ token, usuario: payload });
  } catch (err) {
    next(err);
  }
}

module.exports = { registrar, login, logout, perfil, oauthLogin };
