"use client";

// Pantalla de error del App Router (Sesion 10)
export default function ErrorPage({ error, reset }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-xs font-mono text-red-600 mb-2">ERROR DE APLICACION</p>
      <h2 className="text-2xl font-bold text-slate-900">
        No pudimos cargar esta seccion
      </h2>
      <p className="text-sm text-slate-600 mt-2">
        {error?.message || "Verifica que el servidor backend este activo e intenta nuevamente."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer"
      >
        Reintentar
      </button>
    </div>
  );
}
