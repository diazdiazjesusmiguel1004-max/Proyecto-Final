import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import BadgeEstado from "@/components/BadgeEstado";
import BotonAgregarCarrito from "@/components/BotonAgregarCarrito";
import { API_SERVER, formatearPrecio, resolverImagen } from "@/lib/api";

// Meta tags dinamicos SEO + OpenGraph por producto (Lab 14 - Optimizacion y SEO)
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const res = await fetch(`${API_SERVER}/productos/${id}`, { cache: "no-store" });
    if (!res.ok) return { title: "Producto no encontrado" };
    const p = await res.json();
    return {
      title: p.nombre,
      description: p.descripcion,
      openGraph: {
        title: `${p.nombre} — S/ ${Number(p.precio).toFixed(2)}`,
        description: p.descripcion,
        images: [{ url: resolverImagen(p.imagen), alt: p.nombre }],
        type: "website",
      },
    };
  } catch {
    return { title: "Detalle de Producto" };
  }
}

// Ruta dinamica [id] con await params (Next.js 15) y estrategia SSR (cache: "no-store") (Sesion 10)
export default async function DetalleProductoPage({ params }) {
  const { id } = await params;

  let producto = null;
  try {
    const res = await fetch(`${API_SERVER}/productos/${id}`, {
      cache: "no-store",
    });
    if (res.status === 404) notFound();
    if (res.ok) producto = await res.json();
  } catch {
    producto = null;
  }

  if (!producto) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/productos"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al catalogo
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-6 bg-slate-100 p-8 flex items-center justify-center">
          <img
            src={resolverImagen(producto.imagen)}
            alt={producto.nombre}
            className="w-full max-h-80 object-contain"
          />
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md">
                {producto.categoria}
              </span>
              <BadgeEstado stock={producto.stock} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">{producto.nombre}</h1>
              <p className="text-xs font-mono text-slate-400 mt-1">
                SKU: {producto.sku}
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {producto.descripcion}
            </p>

            {Array.isArray(producto.especificaciones) &&
              producto.especificaciones.length > 0 && (
                <ul className="space-y-1.5 pt-2">
                  {producto.especificaciones.map((esp, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      {esp}
                    </li>
                  ))}
                </ul>
              )}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold font-mono text-slate-900">
                {formatearPrecio(producto.precio)}
              </span>
              <span className="text-xs text-slate-500">
                Stock actual: {producto.stock} unidades
              </span>
            </div>
            <BotonAgregarCarrito producto={producto} grande />
          </div>
        </div>
      </div>
    </div>
  );
}
