import Link from "next/link";

// Pagina estatica SSG generada al compilar (Sesion 09)
export const metadata = {
  title: "Arquitectura del Proyecto | TechStore",
  description: "Mapa completo de los temas de las sesiones S01 a S13 implementados en TechStore.",
};

const TEMAS = [
  {
    sesion: "S01 - S02",
    titulo: "Node.js, Eventos y Modulos",
    detalle:
      "EventEmitter (storeEvents.js), CommonJS en backend, ES Modules en frontend, modulos nativos (fs, path, os, crypto, zlib) y separacion dependencies/devDependencies.",
  },
  {
    sesion: "S03",
    titulo: "Gestion de Archivos y Streams",
    detalle:
      "fs/promises para persistencia y logs asincronos, multer para subida de imagenes, y pipeline() + Readable + zlib.createGzip() para exportar catalogo CSV y .csv.gz sin saturar RAM.",
  },
  {
    sesion: "S04 - S05",
    titulo: "Express.js y API RESTful",
    detalle:
      "express.Router modular (routes/controllers/models/middlewares), helmet, cors, morgan, compression, versionado /api/v1, CRUD completo con paginacion y codigos HTTP 200/201/204/400/401/403/404/500.",
  },
  {
    sesion: "S06",
    titulo: "Base de Datos con Mongoose",
    detalle:
      "Conexion con pool en config/db.js, modelos Usuario, Producto y Pedido con timestamps e indices, variables .env + .env.example y respaldo automatico en JSON si no hay MONGO_URI.",
  },
  {
    sesion: "S07",
    titulo: "Autenticacion y Seguridad Backend",
    detalle:
      "Hashing de contrasenas con bcrypt (10 rondas, select: false), tokens JWT firmados con expiracion 1h, cookie httpOnly refreshToken, y middlewares verificarToken (401) + verificarRol (403).",
  },
  {
    sesion: "S08 - S10",
    titulo: "Next.js App Router y Renderizado",
    detalle:
      "SSG (/nosotros), ISR (/ y /productos con revalidate: 60), SSR (/productos/[id] con await params y cache: no-store), CSR (/carrito, /panel, /admin), layouts anidados, loading.js, error.js y not-found.js.",
  },
  {
    sesion: "S11 - S12",
    titulo: "Componentes, Tailwind, CSS Modules y APIs Integradas",
    detalle:
      "Server Components por defecto, hojas 'use client' aisladas, Tailwind CSS mobile-first, CSS Modules en BadgeEstado.module.css y Route Handlers en /api/health y /api/newsletter.",
  },
  {
    sesion: "S13",
    titulo: "NextAuth.js y Guardia de Rutas",
    detalle:
      "Cookies httpOnly seguras con NextAuth.js, middleware.js protegiendo /panel y /admin por sesion y rol, y doble validacion en UI + servidor.",
  },
];

export default function NosotrosPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-3">
        <span className="inline-block text-xs font-mono font-medium text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          Renderizado SSG · Generado estaticamente
        </span>
        <h1 className="text-3xl font-bold text-slate-900">
          Acerca de TechStore y su arquitectura
        </h1>
        <p className="text-slate-600 max-w-2xl leading-relaxed">
          Esta pagina se genera una sola vez al compilar (SSG) porque su contenido es
          compartido por todos los visitantes. Aqui se resumen todas las sesiones del
          curso Desarrollo de Aplicaciones Web Avanzado (Tecsup C24) aplicadas en el
          proyecto.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TEMAS.map((t) => (
          <div
            key={t.sesion}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-teal-700">
                {t.sesion}
              </span>
            </div>
            <h2 className="text-base font-semibold text-slate-900">{t.titulo}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.detalle}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">Cuentas de prueba listas para evaluar</h3>
          <p className="text-sm text-slate-300 mt-1 font-mono">
            Admin: admin@techstore.pe / Admin123! · Cliente: cliente@techstore.pe / Cliente123!
          </p>
        </div>
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-500 transition shrink-0"
        >
          Probar login
        </Link>
      </div>
    </div>
  );
}
