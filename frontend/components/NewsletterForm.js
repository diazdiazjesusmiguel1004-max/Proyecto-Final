"use client";

import { useState } from "react";

// Formulario cliente que consume la API integrada de Next.js (/api/newsletter) (Sesion 12)
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState({ tipo: "", mensaje: "" });
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(e) {
    e.preventDefault();
    setEnviando(true);
    setEstado({ tipo: "", mensaje: "" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEstado({ tipo: "error", mensaje: data.error || "No se pudo registrar" });
      } else {
        setEstado({ tipo: "ok", mensaje: data.mensaje });
        setEmail("");
      }
    } catch {
      setEstado({ tipo: "error", mensaje: "Error de red al suscribirte" });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={manejarEnvio} className="flex flex-col sm:flex-row gap-2.5 w-full max-w-md">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="tu@correo.pe"
        className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-teal-600"
      />
      <button
        type="submit"
        disabled={enviando}
        className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer disabled:opacity-50"
      >
        {enviando ? "Enviando..." : "Suscribirme"}
      </button>
      {estado.mensaje && (
        <p
          className={`text-xs sm:col-span-2 w-full mt-1 ${
            estado.tipo === "ok" ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {estado.mensaje}
        </p>
      )}
    </form>
  );
}
