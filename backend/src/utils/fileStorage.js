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
  {
    _id: "prod-teclado-air75",
    nombre: "Teclado Mecanico NuPhy Air75 V2",
    slug: "teclado-mecanico-nuphy-air75-v2",
    descripcion:
      "Teclado mecanico ultra delgado low-profile con conectividad trimodo 2.4GHz, Bluetooth 5.1 y USB-C, teclas PBT y 1000Hz de polling rate.",
    precio: 489.0,
    categoria: "Perifericos",
    stock: 14,
    sku: "TS-PER-007",
    imagen: "/images/teclado.svg",
    destacado: true,
    especificaciones: ["Low-Profile Hot-Swap", "Trimodo 2.4GHz / BT / USB-C", "Teclas PBT Double-Shot"],
  },
  {
    _id: "prod-mouse-superlight",
    nombre: "Mouse Gaming Ultraligero Superlight 2",
    slug: "mouse-gaming-ultraligero-superlight-2",
    descripcion:
      "Diseno simetrico de solo 60 gramos con switches hibridos optico-mecanicos y sensor de alta precision para respuesta instantanea.",
    precio: 519.0,
    categoria: "Perifericos",
    stock: 11,
    sku: "TS-PER-008",
    imagen: "/images/mouse.svg",
    destacado: false,
    especificaciones: ["Peso ultraligero 60g", "Autonomia 95 horas", "Sensor 32000 DPI"],
  },
  {
    _id: "prod-monitor-ultrawide",
    nombre: "Monitor Ultrawide 34\" QHD Curvo 144Hz",
    slug: "monitor-ultrawide-34-qhd-curvo-144hz",
    descripcion:
      "Pantalla panoramica 21:9 de 3440x1440 pixeles con curvatura 1500R para trabajar con multiples ventanas, codigo y edicion sin marcos intermedios.",
    precio: 1890.0,
    categoria: "Monitores",
    stock: 7,
    sku: "TS-MON-009",
    imagen: "/images/monitor.svg",
    destacado: true,
    especificaciones: ["34\" 3440x1440 21:9", "144Hz 1ms", "Picture-by-Picture (PBP)"],
  },
  {
    _id: "prod-monitor-portatil",
    nombre: "Monitor Portatil 15.6\" Full HD USB-C",
    slug: "monitor-portatil-156-fhd-usbc",
    descripcion:
      "Segunda pantalla ultradelgada con funda magnetica inteligente y conexion de un solo cable USB-C para trabajar desde cualquier lugar.",
    precio: 749.0,
    categoria: "Monitores",
    stock: 16,
    sku: "TS-MON-010",
    imagen: "/images/monitor.svg",
    destacado: false,
    especificaciones: ["Panel IPS 1080p", "Peso 720g", "Incluye funda soporte"],
  },
  {
    _id: "prod-microfono-usb",
    nombre: "Microfono USB Condensador Podcast Pro",
    slug: "microfono-usb-condensador-podcast-pro",
    descripcion:
      "Patron cardioide de calidad estudio con boton mute tactil, monitoreo sin latencia por jack 3.5mm y base metalica antivibracion.",
    precio: 359.0,
    categoria: "Audio",
    stock: 20,
    sku: "TS-AUD-011",
    imagen: "/images/microfono.svg",
    destacado: false,
    especificaciones: ["Patron Cardioide 24-bit", "Plug & Play USB-C", "Monitoreo en vivo"],
  },
  {
    _id: "prod-parlantes-estudio",
    nombre: "Monitores de Estudio Activos 4\" Bluetooth",
    slug: "monitores-estudio-activos-4-bluetooth",
    descripcion:
      "Par de parlantes de referencia con respuesta plana, woofers de kevlar de 4 pulgadas y entradas balanceadas TRS mas Bluetooth 5.0.",
    precio: 629.0,
    categoria: "Audio",
    stock: 10,
    sku: "TS-AUD-012",
    imagen: "/images/parlantes.svg",
    destacado: false,
    especificaciones: ["Potencia 50W RMS", "Woofer 4\" + Tweeter seda", "TRS + RCA + Bluetooth"],
  },
  {
    _id: "prod-ram-ddr5-32",
    nombre: "Memoria RAM DDR5 32GB (2x16GB) 6000MHz",
    slug: "memoria-ram-ddr5-32gb-6000mhz",
    descripcion:
      "Kit dual-channel de alto rendimiento con disipador de aluminio de perfil bajo y perfiles XMP 3.0 / EXPO para compilacion y maquinas virtuales.",
    precio: 459.0,
    categoria: "Componentes",
    stock: 22,
    sku: "TS-CMP-013",
    imagen: "/images/ram.svg",
    destacado: false,
    especificaciones: ["32GB (2x16GB) DDR5", "6000 MHz CL30", "Intel XMP 3.0 / AMD EXPO"],
  },
  {
    _id: "prod-gpu-rtx4060ti",
    nombre: "Tarjeta Grafica RTX 4060 Ti 8GB Dual",
    slug: "tarjeta-grafica-rtx-4060-ti-8gb-dual",
    descripcion:
      "Arquitectura Ada Lovelace con aceleracion por IA, DLSS 3 y doble ventilador axial silencioso para renderizado 3D, IA local y gaming.",
    precio: 1790.0,
    categoria: "Componentes",
    stock: 5,
    sku: "TS-CMP-014",
    imagen: "/images/gpu.svg",
    destacado: true,
    especificaciones: ["8GB GDDR6", "DLSS 3 + Ray Tracing", "Doble ventilador 0dB"],
  },
  {
    _id: "prod-webcam-4k",
    nombre: "Webcam 4K HDR con Enfoque Automatico",
    slug: "webcam-4k-hdr-enfoque-automatico",
    descripcion:
      "Sensor Sony 4K a 30fps con correccion automatica de luz baja, doble microfono con reduccion de ruido y tapa fisica de privacidad.",
    precio: 329.0,
    categoria: "Accesorios",
    stock: 19,
    sku: "TS-ACC-015",
    imagen: "/images/webcam.svg",
    destacado: false,
    especificaciones: ["4K UHD 30fps / 1080p 60fps", "HDR + Autofocus", "Tapa de privacidad"],
  },
  {
    _id: "prod-brazo-monitor",
    nombre: "Brazo Articulado Hidraulico para Monitor",
    slug: "brazo-articulado-hidraulico-monitor",
    descripcion:
      "Soporte de escritorio con piston a gas para monitores de 17 a 34 pulgadas (hasta 9 kg), rotacion 360 grados y organizador interno de cables.",
    precio: 189.0,
    categoria: "Accesorios",
    stock: 30,
    sku: "TS-ACC-016",
    imagen: "/images/dock.svg",
    destacado: false,
    especificaciones: ["VESA 75x75 y 100x100", "Soporta hasta 9 kg", "Prensa C + pasacables"],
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
