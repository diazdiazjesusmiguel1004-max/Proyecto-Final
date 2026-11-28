"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { API_PUBLIC, formatearPrecio, resolverImagen } from "@/lib/api";
import { trackPurchase } from "@/lib/analytics";

// Estrategia CSR: carrito interactivo del usuario (Sesion 09 y 10)
export default function CarritoPage() {
  const { items, actualizarCantidad, quitarDelCarrito, vaciarCarrito, totalPrecio } =
    useCart();
  const { data: session } = useSession();
  const router = useRouter();

  const [direccion, setDireccion] = useState("Av. Cascanueces 2221, Santa Anita, Lima");
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  async function finalizarCompra(e) {
    e.preventDefault();
    if (!session) {
      router.push("/login");
      return;
    }

    setEnviando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      const res = await fetch(`${API_PUBLIC}/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          direccion,
          items: items.map((i) => ({
            productoId: i._id,
            nombre: i.nombre,
            precio: i.precio,
            cantidad: i.cantidad,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensaje({ tipo: "error", texto: data.error || "No se pudo crear el pedido" });
      } else {
        trackPurchase(data);
        vaciarCarrito();
        setMensaje({
          tipo: "ok",
          texto: `Pedido #${data._id} confirmado correctamente. Revisa tu historial en Mi Panel.`,
        });
      }
    } catch {
      setMensaje({ tipo: "error", texto: "Error de conexion con el servidor" });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Carrito de compras</h1>
        <p className="text-sm text-slate-500 mt-1">
          Revisa tus productos y confirma tu direccion de entrega.
        </p>
      </div>

      {mensaje.texto && (
        <div
          className={`p-4 rounded-xl text-sm border ${
            mensaje.tipo === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {mensaje.texto}{" "}
          {mensaje.tipo === "ok" && (
            <Link href="/panel" className="font-semibold underline ml-1">
              Ir a Mi Panel →
            </Link>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-600 font-medium">Tu carrito esta vacio.</p>
          <Link
            href="/productos"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition"
          >
            Explorar catalogo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4"
              >
                <img
                  src={resolverImagen(item.imagen)}
                  alt={item.nombre}
                  className="w-20 h-16 object-contain bg-slate-100 rounded-lg p-1.5"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {item.nombre}
                  </p>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    {formatearPrecio(item.precio)} c/u
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => actualizarCantidad(item._id, -1)}
                    className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-mono font-medium">
                    {item.cantidad}
                  </span>
                  <button
                    type="button"
                    onClick={() => actualizarCantidad(item._id, 1)}
                    className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-sm font-mono font-bold text-slate-900 w-24 text-right">
                  {formatearPrecio(item.precio * item.cantidad)}
                </span>

                <button
                  type="button"
                  onClick={() => quitarDelCarrito(item._id)}
                  className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label="Quitar producto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={finalizarCompra}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 h-fit space-y-5"
          >
            <h2 className="text-base font-bold text-slate-900">Resumen del pedido</h2>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Direccion de entrega
              </label>
              <textarea
                required
                rows={2}
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
              <span className="text-sm text-slate-600">Total a pagar</span>
              <span className="text-xl font-bold font-mono text-slate-900">
                {formatearPrecio(totalPrecio)}
              </span>
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-3 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer disabled:opacity-50"
            >
              {!session
                ? "Inicia sesion para comprar"
                : enviando
                ? "Procesando pedido..."
                : "Confirmar pedido"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
