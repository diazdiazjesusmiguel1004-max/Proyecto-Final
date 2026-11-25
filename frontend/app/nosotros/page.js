import Link from "next/link";
import { ShieldCheck, Truck, Headphones, MapPin } from "lucide-react";

// Pagina estatica SSG generada al compilar (Sesion 09)
export const metadata = {
  title: "Nosotros | TechStore",
  description: "Conoce la historia, mision y compromiso de calidad de TechStore Peru.",
};

const PILARES = [
  {
    icono: ShieldCheck,
    titulo: "Curaduria tecnica real",
    detalle:
      "Solo incorporamos hardware que probamos en jornadas reales de trabajo: switches durables, paneles calibrados y materiales solidos.",
  },
  {
    icono: Truck,
    titulo: "Despacho agil en Lima y provincias",
    detalle:
      "Preparamos tu pedido el mismo dia habil con empaque reforzado y seguimiento desde tu cuenta.",
  },
  {
    icono: Headphones,
    titulo: "Asesoria sin tecnicismos vacios",
    detalle:
      "Te ayudamos a elegir el monitor, teclado o dock compatible con tu equipo antes y despues de tu compra.",
  },
  {
    icono: MapPin,
    titulo: "Soporte y garantia local",
    detalle:
      "Atencion directa en Lima para cambios, garantias oficiales y pedidos corporativos para equipos de trabajo.",
  },
];

export default function NosotrosPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="space-y-4">
        <span className="inline-block text-xs font-mono font-medium text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          Sobre TechStore
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Herramientas confiables para construir tu mejor espacio de trabajo.
        </h1>
        <p className="text-slate-600 max-w-2xl leading-relaxed">
          Nacimos en Lima con una idea sencilla: acercar perifericos de calidad profesional
          sin esperas interminables ni sobrecostos. Seleccionamos cada producto pensando en
          ergonomia, durabilidad y rendimiento diario.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PILARES.map((p) => {
          const Icono = p.icono;
          return (
            <div
              key={p.titulo}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5"
            >
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                <Icono className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">{p.titulo}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{p.detalle}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">¿Listo para renovar tu escritorio?</h3>
          <p className="text-sm text-slate-300 mt-1">
            Explora nuestro catalogo actualizado con stock disponible para entrega inmediata.
          </p>
        </div>
        <Link
          href="/productos"
          className="px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-500 transition shrink-0"
        >
          Ver catalogo
        </Link>
      </div>
    </div>
  );
}
