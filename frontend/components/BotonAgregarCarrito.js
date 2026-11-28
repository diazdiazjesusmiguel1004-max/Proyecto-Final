"use client";

import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "./CartContext";
import { trackAddToCart } from "@/lib/analytics";

// Componente hoja "use client" aislado para interactividad (Sesion 11)
export default function BotonAgregarCarrito({ producto, grande = false }) {
  const { agregarAlCarrito } = useCart();
  const [agregado, setAgregado] = useState(false);

  function manejarClick() {
    agregarAlCarrito(producto);
    trackAddToCart(producto);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1400);
  }

  return (
    <button
      type="button"
      onClick={manejarClick}
      disabled={producto.stock <= 0}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        grande ? "px-6 py-3 text-sm w-full sm:w-auto" : "px-3.5 py-2 text-xs w-full"
      } ${
        agregado
          ? "bg-emerald-700 text-white"
          : "bg-slate-900 text-white hover:bg-teal-700"
      }`}
    >
      {agregado ? (
        <>
          <Check className="w-4 h-4" />
          Agregado
        </>
      ) : (
        <>
          <ShoppingBag className="w-4 h-4" />
          {producto.stock <= 0 ? "Sin stock" : "Agregar al carrito"}
        </>
      )}
    </button>
  );
}
