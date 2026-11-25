import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Zap } from "lucide-react";
import TarjetaProducto from "@/components/TarjetaProducto";
import NewsletterForm from "@/components/NewsletterForm";
import { API_SERVER } from "@/lib/api";

// Estrategia ISR: regenera el HTML del inicio cada 60 segundos (Sesiones 09 y 10)
async function obtenerDestacados() {
  try {
    const res = await fetch(`${API_SERVER}/productos?destacado=true&limit=6`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.datos || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const destacados = await obtenerDestacados();

  return (
    <div>
      {/* Hero limpio y directo */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block text-xs font-mono font-medium text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
              Coleccion 2026 · Hardware para Desarrolladores
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]">
              Equipa tu escritorio con herramientas pensadas para durar.
            </h1>
            <p className="text-base text-slate-600 max-w-xl leading-relaxed">
              Teclados mecanicos, monitores calibrados y perifericos de precision.
              Construido con arquitectura full-stack Express + Next.js App Router,
              autenticacion JWT/NextAuth y exportacion por Streams.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/productos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition"
              >
                Explorar catalogo
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/nosotros"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50 transition"
              >
                Ver arquitectura del proyecto
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
              <img
                src="/images/teclado.svg"
                alt="Teclado mecanico Keychron"
                className="w-full h-48 object-contain"
              />
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Keychron K2 Pro Wireless
                  </p>
                  <p className="text-xs text-slate-500">Switches tactiles · Aluminio</p>
                </div>
                <span className="font-mono font-bold text-teal-700">S/ 429.00</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Envio rapido en Lima</h3>
              <p className="text-xs text-slate-600 mt-1">
                Despacho en 24 horas con seguimiento en tiempo real desde tu panel.
              </p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Seguridad de extremo a extremo</h3>
              <p className="text-xs text-slate-600 mt-1">
                Sesiones httpOnly con NextAuth.js, hashing bcrypt y autorizacion por roles.
              </p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
            <Zap className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Renderizado hibrido</h3>
              <p className="text-xs text-slate-600 mt-1">
                Combina SSG, ISR, SSR y CSR en una sola aplicacion Next.js App Router.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Catalogo Destacado (ISR) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Productos destacados</h2>
            <p className="text-sm text-slate-600 mt-1">
              Renderizados en servidor con ISR (revalidacion cada 60 segundos).
            </p>
          </div>
          <Link
            href="/productos"
            className="text-sm font-medium text-teal-700 hover:underline inline-flex items-center gap-1"
          >
            Ver todo el catalogo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {destacados.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Inicia el servidor backend en el puerto 4000 para visualizar el catalogo en vivo.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {destacados.map((p) => (
              <TarjetaProducto
                key={p._id}
                id={p._id}
                nombre={p.nombre}
                precio={p.precio}
                categoria={p.categoria}
                stock={p.stock}
                imagen={p.imagen}
                sku={p.sku}
              />
            ))}
          </div>
        )}
      </section>

      {/* Newsletter usando API integrada de Next.js */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 md:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Recibe avisos de reposicion y novedades
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Procesado mediante Route Handler integrado de Next.js (/api/newsletter).
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
