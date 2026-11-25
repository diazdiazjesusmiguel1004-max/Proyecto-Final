"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Package, ShieldCheck, User } from "lucide-react";
import { API_PUBLIC, formatearPrecio } from "@/lib/api";

// Pagina privada protegida por middleware.js de NextAuth (Sesion 13)
export default function PanelUsuarioPage() {
  const { data: session } = useSession();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!session?.accessToken) return;
    fetch(`${API_PUBLIC}/pedidos`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    })
      .then((r) => (r.ok ? r.json() : { datos: [] }))
      .then((d) => setPedidos(d.datos || []))
      .catch(() => setPedidos([]))
      .finally(() => setCargando(false));
  }, [session?.accessToken]);

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Hola, {session?.user?.name || "Usuario"}
            </h1>
            <p className="text-sm text-slate-500">
              {session?.user?.email} · Rol:{" "}
              <span className="font-mono font-semibold text-teal-700 uppercase">
                {session?.user?.rol}
              </span>
            </p>
          </div>
        </div>

        {session?.user?.rol === "admin" && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            Abrir Panel Admin
          </Link>
        )}
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-teal-700" />
          <h2 className="text-lg font-bold text-slate-900">Mis pedidos recientes</h2>
        </div>

        {cargando ? (
          <p className="text-sm text-slate-500">Cargando pedidos...</p>
        ) : pedidos.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">Aun no has realizado ningun pedido.</p>
            <Link
              href="/productos"
              className="inline-block text-sm font-medium text-teal-700 hover:underline"
            >
              Ir al catalogo →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {pedidos.map((ped) => (
              <div
                key={ped._id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      Pedido #{ped._id}
                    </span>
                    <span className="text-xs text-slate-400 ml-3">
                      {new Date(ped.createdAt).toLocaleString("es-PE")}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 uppercase">
                      {ped.estado}
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatearPrecio(ped.total)}
                    </span>
                  </div>
                </div>
                <ul className="text-sm text-slate-600 space-y-1">
                  {ped.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {item.cantidad}x {item.nombre}
                      </span>
                      <span className="font-mono">
                        {formatearPrecio(item.precio * item.cantidad)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-slate-400">Entrega: {ped.direccion}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
