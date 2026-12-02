const fs = require("fs/promises");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const dataDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "techstore-data")
  : path.join(__dirname, "..", "..", "data");
const storePath = path.join(dataDir, "store.json");

const PRODUCTOS_INICIALES = [
  {
    _id: "prod-teclado-k2",
    nombre: "Teclado Mecanico Keychron K2 Pro",
    slug: "teclado-mecanico-keychron-k2-pro",
    descripcion:
      "Teclado mecanico inalambrico 75% con switches tactiles hot-swap, chasis de aluminio y compatibilidad QMK/VIA para productividad y programacion.",
    precio: 429.0,
    categoria: "Perifericos",
    stock: 18,
    sku: "TS-PER-001",
    imagen: "/images/teclado.svg",
    destacado: true,
    especificaciones: ["Bluetooth 5.1 + USB-C", "Switches Brown Hot-Swap", "Bateria 4000 mAh"],
  },
  {
    _id: "prod-mouse-mx3s",
    nombre: "Mouse Ergonomico MX Master 3S",
    slug: "mouse-ergonomico-mx-master-3s",
    descripcion:
      "Sensor optico de 8000 DPI que funciona incluso sobre vidrio, rueda electromagnetica MagSpeed y clics silenciosos para jornadas largas.",
    precio: 389.0,
    categoria: "Perifericos",
    stock: 24,
    sku: "TS-PER-002",
    imagen: "/images/mouse.svg",
    destacado: true,
    especificaciones: ["8000 DPI", "Multi-dispositivo (3 equipos)", "Carga rapida USB-C"],
  },
  {
    _id: "prod-monitor-4k",
    nombre: "Monitor ProArt 27\" 4K USB-C",
    slug: "monitor-proart-27-4k-usbc",
    descripcion:
      "Panel IPS 4K UHD con calibracion de fabrica Delta E < 2, cobertura 100% sRGB y puerto USB-C con 96W Power Delivery para tu laptop.",
    precio: 1690.0,
    categoria: "Monitores",
    stock: 9,
    sku: "TS-MON-003",
    imagen: "/images/monitor.svg",
    destacado: true,
    especificaciones: ["27\" 3840x2160 IPS", "USB-C 96W PD", "Soporte ergonomico pivot"],
  },
  {
    _id: "prod-audifonos-anc",
    nombre: "Audifonos Studio ANC Pro",
    slug: "audifonos-studio-anc-pro",
    descripcion:
      "Cancelacion activa de ruido adaptativa, audio Hi-Res de baja latencia y 45 horas de autonomia continua para concentrarte sin distracciones.",
    precio: 549.0,
    categoria: "Audio",
    stock: 15,
    sku: "TS-AUD-004",
    imagen: "/images/audifonos.svg",
    destacado: true,
    especificaciones: ["ANC Hibrido 42dB", "45h de bateria", "Multipunto Bluetooth 5.3"],
  },
  {
    _id: "prod-ssd-nvme-2tb",
    nombre: "SSD NVMe M.2 2TB PCIe 4.0",
    slug: "ssd-nvme-m2-2tb-pcie4",
    descripcion:
      "Velocidades de lectura de hasta 7300 MB/s con disipador termico de grafeno. Ideal para compilacion, Docker y edicion 4K.",
    precio: 499.0,
    categoria: "Componentes",
    stock: 32,
    sku: "TS-CMP-005",
    imagen: "/images/ssd.svg",
    destacado: false,
    especificaciones: ["7300 MB/s lectura", "PCIe Gen4 x4", "Garantia 5 anos"],
  },
  {
    _id: "prod-hub-thunderbolt",
    nombre: "Docking Station USB-C 11 en 1",
    slug: "docking-station-usbc-11-en-1",
    descripcion:
      "Expande tu estacion de trabajo con doble salida HDMI 4K, Ethernet Gigabit, lector SD UHS-II y carga passthrough de 100W.",
    precio: 279.0,
    categoria: "Accesorios",
    stock: 27,
    sku: "TS-ACC-006",
    imagen: "/images/dock.svg",
    destacado: false,
    especificaciones: ["2x HDMI 4K 60Hz", "Ethernet 1Gbps", "Aluminio CNC"],
  },
];

async function inicializarStore() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(storePath);
  } catch {
    const now = new Date().toISOString();
    const adminHash = await bcrypt.hash("Admin123!", 10);
    const clienteHash = await bcrypt.hash("Cliente123!", 10);

    const inicial = {
      usuarios: [
        {
          _id: "usr-admin-001",
          nombre: "Administrador TechStore",
          email: "admin@techstore.pe",
          clave: adminHash,
          rol: "admin",
          activo: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: "usr-cliente-001",
          nombre: "Estudiante Tecsup",
          email: "cliente@techstore.pe",
          clave: clienteHash,
          rol: "usuario",
          activo: true,
          createdAt: now,
          updatedAt: now,
        },
      ],
      productos: PRODUCTOS_INICIALES.map((p) => ({
        ...p,
        createdAt: now,
        updatedAt: now,
      })),
      pedidos: [
        {
          _id: "ped-demo-001",
          usuarioId: "usr-cliente-001",
          usuarioNombre: "Estudiante Tecsup",
          usuarioEmail: "cliente@techstore.pe",
          items: [
            {
              productoId: "prod-teclado-k2",
              nombre: "Teclado Mecanico Keychron K2 Pro",
              precio: 429.0,
              cantidad: 1,
            },
          ],
          total: 429.0,
          estado: "confirmado",
          direccion: "Av. Cascanueces 2221, Santa Anita, Lima",
          createdAt: now,
          updatedAt: now,
        },
      ],
    };

    await fs.writeFile(storePath, JSON.stringify(inicial, null, 2), "utf8");
  }
}

async function leerStore() {
  await inicializarStore();
  const contenido = await fs.readFile(storePath, "utf8");
  return JSON.parse(contenido);
}

async function guardarStore(datos) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(storePath, JSON.stringify(datos, null, 2), "utf8");
}

function generarId(prefijo = "id") {
  return `${prefijo}-${crypto.randomUUID().slice(0, 8)}`;
}

module.exports = {
  inicializarStore,
  leerStore,
  guardarStore,
  generarId,
  PRODUCTOS_INICIALES,
  storePath,
};
