// Pantalla de carga automatica del App Router (Sesion 10)
export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded-lg w-64" />
        <div className="h-4 bg-slate-200 rounded w-96 max-w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 bg-slate-200 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
