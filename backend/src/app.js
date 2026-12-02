const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const path = require("path");

const { requestLogger } = require("./middlewares/requestLogger");
const { errorHandler } = require("./middlewares/errorHandler");
const { uploadsDir } = require("./middlewares/upload");

const authRoutes = require("./routes/auth.routes");
const productosRoutes = require("./routes/productos.routes");
const pedidosRoutes = require("./routes/pedidos.routes");
const reportesRoutes = require("./routes/reportes.routes");
const sistemaRoutes = require("./routes/sistema.routes");

const app = express();

// Middlewares de seguridad, CORS, compresion y parseo (Sesiones 03, 04 y 08)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes("*") ||
        origin === "http://localhost:3000" ||
        origin.endsWith(".vercel.app")
      ) {
        return cb(null, true);
      }
      return cb(new Error("Origen no permitido por politica CORS"));
    },
    credentials: true,
  })
);
app.use(compression());
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use(requestLogger);

// Servir archivos subidos desde el mismo directorio de Multer (local y Vercel)
app.use("/uploads", express.static(uploadsDir));

// Ruta raiz informativa
app.get("/", (req, res) => {
  res.json({
    proyecto: "TechStore API - Proyecto Final Tecsup",
    version: "1.0.0",
    endpoints: {
      estado: "/api/v1/sistema/estado",
      auth: "/api/v1/auth",
      productos: "/api/v1/productos",
      pedidos: "/api/v1/pedidos",
      reportes: "/api/v1/reportes/productos/csv",
    },
  });
});

// Rutas versionadas RESTful (Sesion 05)
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/productos", productosRoutes);
app.use("/api/v1/pedidos", pedidosRoutes);
app.use("/api/v1/reportes", reportesRoutes);
app.use("/api/v1/sistema", sistemaRoutes);

// 404 para rutas inexistentes
app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// Middleware centralizado de errores (siempre al final - Sesion 04 y 05)
app.use(errorHandler);

module.exports = app;
