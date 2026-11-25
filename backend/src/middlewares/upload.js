const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

// Subida de archivos por streaming con multer (Sesion 03)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "..", "uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".png";
    cb(null, `prod-${crypto.randomUUID().slice(0, 8)}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const permitidos = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
  if (permitidos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error("Solo se permiten imagenes JPG, PNG, WEBP o SVG");
    err.status = 400;
    cb(err);
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

module.exports = { upload };
