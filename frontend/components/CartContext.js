"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem("techstore_cart");
      if (guardado) setItems(JSON.parse(guardado));
    } catch {
      // ignorar si localStorage no esta disponible
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("techstore_cart", JSON.stringify(items));
    } catch {
      // ignorar
    }
  }, [items]);

  function agregarAlCarrito(producto) {
    setItems((prev) => {
      const existe = prev.find((i) => i._id === producto._id);
      if (existe) {
        return prev.map((i) =>
          i._id === producto._id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [
        ...prev,
        {
          _id: producto._id,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          imagen: producto.imagen,
          categoria: producto.categoria,
          cantidad: 1,
        },
      ];
    });
  }

  function actualizarCantidad(id, delta) {
    setItems((prev) =>
      prev
        .map((i) =>
          i._id === id ? { ...i, cantidad: i.cantidad + delta } : i
        )
        .filter((i) => i.cantidad > 0)
    );
  }

  function quitarDelCarrito(id) {
    setItems((prev) => prev.filter((i) => i._id !== id));
  }

  function vaciarCarrito() {
    setItems([]);
  }

  const totalItems = items.reduce((acc, i) => acc + i.cantidad, 0);
  const totalPrecio = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        agregarAlCarrito,
        actualizarCantidad,
        quitarDelCarrito,
        vaciarCarrito,
        totalItems,
        totalPrecio,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
