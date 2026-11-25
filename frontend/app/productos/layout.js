import Link from "next/link";

const CATEGORIAS = [
  "Todas",
  "Perifericos",
  "Monitores",
  "Audio",
  "Componentes",
  "Accesorios",
];

// Layout anidado para la seccion /productos que no se remonta al navegar (Sesion 10)
export default function ProductosLayout({ children }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 lg:sticky lg:top-24">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 px-2 pb-2 border-b border-slate-100">
              Categorias
            </h2>
            <nav className="mt-2 flex flex-row lg:flex-col gap-1 overflow-x-auto">
              {CATEGORIAS.map((cat) => (
                <Link
                  key={cat}
                  href={cat === "Todas" ? "/productos" : `/productos?categoria=${cat}`}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800 whitespace-nowrap transition"
                >
                  {cat}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
