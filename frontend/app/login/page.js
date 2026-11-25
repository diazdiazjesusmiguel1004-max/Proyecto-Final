"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarSubmit(e) {
    e.preventDefault();
    setCargando(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      clave,
      redirect: false,
    });

    setCargando(false);
    if (res?.error) {
      setError("Credenciales invalidas. Verifica tu correo y contrasena.");
      return;
    }
    router.push("/panel");
    router.refresh();
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Iniciar sesion</h1>
          <p className="text-sm text-slate-500">
            Accede a tu cuenta para revisar tus pedidos y continuar comprando.
          </p>
        </div>

        <form onSubmit={manejarSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Correo electronico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@techstore.pe"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Contrasena
            </label>
            <input
              type="password"
              required
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer disabled:opacity-50"
          >
            {cargando ? "Verificando..." : "Entrar"}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <p className="text-xs font-medium text-slate-500">
            Accesos rapidos de demostracion:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@techstore.pe");
                setClave("Admin123!");
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Usar Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("cliente@techstore.pe");
                setClave("Cliente123!");
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Usar Cliente
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600">
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="font-medium text-teal-700 hover:underline">
            Registrate aqui
          </Link>
        </p>
      </div>
    </div>
  );
}
