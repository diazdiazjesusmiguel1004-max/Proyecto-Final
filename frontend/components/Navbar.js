"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { ShoppingBag, ShieldCheck, User, LogOut, Menu, X, Cpu } from "lucide-react";
import { useState } from "react";
import { useCart } from "./CartContext";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { totalItems } = useCart();
  const [abierto, setAbierto] = useState(false);

  const enlaces = [
    { href: "/", label: "Inicio" },
    { href: "/productos", label: "Catalogo" },
    { href: "/nosotros", label: "Nosotros" },
    { href: "/contacto", label: "Contacto" },
  ];

  const activo = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="w-8 h-8 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center">
            <Cpu className="w-4 h-4" />
          </span>
          <span className="tracking-tight text-lg">
            Tech<span className="text-teal-700">Store</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {enlaces.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activo(e.href)
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {e.label}
            </Link>
          ))}
          {session && (
            <Link
              href="/panel"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activo("/panel")
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Mi Panel
            </Link>
          )}
          {session?.user?.rol === "admin" && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activo("/admin")
                  ? "bg-teal-50 text-teal-800"
                  : "text-teal-700 hover:bg-teal-50"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/carrito"
            className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            aria-label="Carrito de compras"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {session ? (
            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className="text-xs text-slate-600 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {session.user.name}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition cursor-pointer"
                title="Cerrar sesion"
              >
                <LogOut className="w-3.5 h-3.5" />
                Salir
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden md:inline-flex px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition"
            >
              Ingresar
            </Link>
          )}

          <button
            type="button"
            onClick={() => setAbierto(!abierto)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Abrir menu"
          >
            {abierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {abierto && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
          {enlaces.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              onClick={() => setAbierto(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {e.label}
            </Link>
          ))}
          {session ? (
            <>
              <Link
                href="/panel"
                onClick={() => setAbierto(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Mi Panel
              </Link>
              {session.user.rol === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setAbierto(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-teal-700 hover:bg-teal-50"
                >
                  Panel Admin
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-left px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Cerrar sesion
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setAbierto(false)}
              className="mt-1 px-3 py-2 rounded-lg text-center text-sm font-medium bg-slate-900 text-white"
            >
              Ingresar
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
