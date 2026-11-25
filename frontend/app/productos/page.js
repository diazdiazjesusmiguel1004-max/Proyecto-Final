import Link from "next/link";
import TarjetaProducto from "@/components/TarjetaProducto";
import { API_SERVER } from "@/lib/api";

// Catalogo con searchParams (Next.js 15 await searchParams), paginacion y estrategia ISR (Sesion 10)
export default async function ProductosPage({ searchParams }) {
  const params = await searchParams;
  const categoria = params?.categoria || "";
  const q = params?.q || "";
  const page = Number(params?.page) || 1;

  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", "6");
  if (categoria) query.set("categoria", categoria);
  if (q) query.set("q", q);

  let data = { datos: [], total: 0, page: 1, totalPages: 1 };
  try {
    const res = await fetch(`${API_SERVER}/productos?${query.toString()}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) data = await res.json();
  } catch {
    // Se mostrara estado vacio si el backend aun no esta corriendo
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {categoria ? `Categoria: ${categoria}` : "Catalogo completo"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {data.total} productos encontrados · Pagina {data.page} de {data.totalPages}
          </p>
        </div>

        <form method="GET" action="/productos" className="flex gap-2">
          {categoria && <input type="hidden" name="categoria" value={categoria} />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Buscar producto o SKU..."
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm w-56 focus:outline-none focus:border-teal-600"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer"
          >
            Buscar
          </button>
        </form>
      </div>

      {data.datos.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-slate-700 font-medium">No se encontraron productos.</p>
          <Link
            href="/productos"
            className="inline-block text-sm text-teal-700 hover:underline"
          >
            Limpiar filtros
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.datos.map((p) => (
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

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => {
                const pQuery = new URLSearchParams();
                if (categoria) pQuery.set("categoria", categoria);
                if (q) pQuery.set("q", q);
                pQuery.set("page", String(n));
                return (
                  <Link
                    key={n}
                    href={`/productos?${pQuery.toString()}`}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium transition ${
                      n === data.page
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {n}
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
