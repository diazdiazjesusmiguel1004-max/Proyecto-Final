"use client";

import { useState } from "react";
import { Mail, MapPin, Clock, Send } from "lucide-react";
import CardContainer from "@/components/CardContainer";
import { trackEvent } from "@/lib/analytics";

export default function ContactoPage() {
  const [form, setForm] = useState({ nombre: "", email: "", mensaje: "" });
  const [enviado, setEnviado] = useState(false);

  function manejarEnvio(e) {
    e.preventDefault();
    trackEvent("contact_form_submit", { form_name: "contacto" });
    setEnviado(true);
    setForm({ nombre: "", email: "", mensaje: "" });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="inline-block text-xs font-mono font-medium text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          Atencion al cliente
        </span>
        <h1 className="text-3xl font-bold text-slate-900 mt-3">Contacto</h1>
        <p className="text-slate-600 mt-1">
          ¿Necesitas asesoria sobre compatibilidad, garantia o compras corporativas? Escribenos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <CardContainer titulo="Canales directos">
            <ul className="space-y-4 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-slate-900">Correo electronico</p>
                  <p>soporte@techstore.pe</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-slate-900">Punto de recojo</p>
                  <p>Av. Cascanueces 2221, Santa Anita, Lima</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-slate-900">Horario</p>
                  <p>Lunes a sabado, 9:00 am – 7:00 pm</p>
                </div>
              </li>
            </ul>
          </CardContainer>
        </div>

        <div className="lg:col-span-7">
          <CardContainer
            titulo="Envianos un mensaje"
            subtitulo="Te respondemos en menos de 24 horas habiles."
          >
            {enviado ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                ¡Gracias por escribirnos! Recibimos tu consulta y nos pondremos en contacto pronto.
              </div>
            ) : (
              <form onSubmit={manejarEnvio} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      required
                      value={form.nombre}
                      onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                      placeholder="Tu nombre"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Correo
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="tu@correo.pe"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Mensaje
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.mensaje}
                    onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
                    placeholder="Cuentanos en que podemos ayudarte..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-600"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Enviar consulta
                </button>
              </form>
            )}
          </CardContainer>
        </div>
      </div>
    </div>
  );
}
