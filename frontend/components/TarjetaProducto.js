import Link from "next/link";
import BadgeEstado from "./BadgeEstado";
import BotonAgregarCarrito from "./BotonAgregarCarrito";
import { formatearPrecio, resolverImagen } from "@/lib/api";

// Server Component reutilizable con props explicitas (Sesion 11)
export default function TarjetaProducto({
  id,
  nombre,
  precio,
  categoria,
  stock,
  imagen,
  sku,
}) {
  return (
    <article className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-teal-600/50 hover:shadow-sm transition">
      <Link
        href={`/productos/${id}`}
        className="block bg-slate-100 aspect-[16/11] overflow-hidden p-4"
      >
        <img
          src={resolverImagen(imagen)}
          alt={nombre}
          className="w-full h-full object-contain group-hover:scale-[1.03] transition duration-300"
        />
      </Link>

      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
            {categoria}
          </span>
          <BadgeEstado stock={stock} />
        </div>

        <div className="flex-1">
          <Link href={`/productos/${id}`} className="block">
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-teal-700 transition line-clamp-2">
              {nombre}
            </h3>
          </Link>
          {sku && (
            <p className="text-xs font-mono text-slate-400 mt-1">SKU: {sku}</p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold text-slate-900 font-mono">
              {formatearPrecio(precio)}
            </span>
            <Link
              href={`/productos/${id}`}
              className="text-xs font-medium text-slate-500 hover:text-teal-700"
            >
              Ver detalle →
            </Link>
          </div>
          <BotonAgregarCarrito
            producto={{ _id: id, nombre, precio, imagen, categoria, stock }}
          />
        </div>
      </div>
    </article>
  );
}
