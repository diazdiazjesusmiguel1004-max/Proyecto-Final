import Link from "next/link";

// Pagina 404 personalizada del App Router (Sesion 10)
export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="text-sm font-mono font-bold text-teal-700">404</p>
      <h1 className="text-3xl font-bold text-slate-900 mt-2">
        Pagina o producto no encontrado
      </h1>
      <p className="text-sm text-slate-600 mt-3">
        El recurso que buscas no existe o fue movido de lugar.
      </p>
      <div className="mt-8 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition"
        >
          Volver al inicio
        </Link>
        <Link
          href="/productos"
          className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 transition"
        >
          Explorar catalogo
        </Link>
      </div>
    </div>
  );
}
