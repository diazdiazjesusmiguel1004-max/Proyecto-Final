"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  FileArchive,
  Activity,
  Upload,
  Server,
} from "lucide-react";
import { API_PUBLIC, formatearPrecio } from "@/lib/api";

// Panel Admin: CRUD completo (GET/POST/PUT/DELETE), Multer upload, Streams CSV/Gzip y monitoreo OS
export default function AdminPage() {
  const { data: session } = useSession();
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [sistema, setSistema] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);
  const [editandoId, setEditandoId] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    categoria: "Perifericos",
    stock: "10",
    destacado: true,
  });
  const [archivoImagen, setArchivoImagen] = useState(null);

  async function cargarDatos() {
    setCargando(true);
    try {
      const peticiones = [
        fetch(`${API_PUBLIC}/productos?limit=50`),
        fetch(`${API_PUBLIC}/sistema/estado`),
      ];
      if (session?.accessToken) {
        peticiones.push(
          fetch(`${API_PUBLIC}/pedidos`, {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          })
        );
      }
      const [resProd, resSis, resPed] = await Promise.all(peticiones);
      if (resProd?.ok) {
        const d = await resProd.json();
        setProductos(d.datos || []);
      }
      if (resSis?.ok) setSistema(await resSis.json());
      if (resPed?.ok) {
        const pData = await resPed.json();
        setPedidos(pData.datos || []);
      }
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, [session?.accessToken]);

  async function cambiarEstadoPedido(pedidoId, nuevoEstado) {
    const res = await fetch(`${API_PUBLIC}/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ estado: nuevoEstado }),
    });
    if (res.ok) {
      setMensaje(`Estado del pedido actualizado a "${nuevoEstado}".`);
      cargarDatos();
    } else {
      setMensaje("No se pudo actualizar el estado del pedido.");
    }
  }

  async function crearProducto(e) {
    e.preventDefault();
    setMensaje("");
    try {
      let imagenUrl = "/images/teclado.svg";

      // Si el admin adjunto una imagen, la subimos primero con multer (Sesion 03)
      if (archivoImagen) {
        const fd = new FormData();
        fd.append("imagen", archivoImagen);
        const upRes = await fetch(`${API_PUBLIC}/productos/nuevo/imagen`, {
          method: "POST",
          headers: { Authorization: `Bearer ${session.accessToken}` },
          body: fd,
        });
        if (upRes.ok) {
          const upData = await upRes.json();
          imagenUrl = upData.imagen;
        }
      }

      const url = editandoId
        ? `${API_PUBLIC}/productos/${editandoId}`
        : `${API_PUBLIC}/productos`;
      const method = editandoId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          ...form,
          precio: Number(form.precio),
          stock: Number(form.stock),
          ...(archivoImagen || !editandoId ? { imagen: imagenUrl } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensaje(`Error: ${data.error}`);
        return;
      }
      setMensaje(
        editandoId
          ? `Producto "${data.nombre}" actualizado correctamente (200 OK).`
          : `Producto "${data.nombre}" creado correctamente (201 Created).`
      );
      setEditandoId(null);
      setForm({
        nombre: "",
        descripcion: "",
        precio: "",
        categoria: "Perifericos",
        stock: "10",
        destacado: true,
      });
      setArchivoImagen(null);
      cargarDatos();
    } catch {
      setMensaje("Error de red al guardar producto");
    }
  }

  function seleccionarParaEditar(p) {
    setEditandoId(p._id);
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion || "",
      precio: String(p.precio),
      categoria: p.categoria,
      stock: String(p.stock),
      destacado: Boolean(p.destacado),
    });
    setMensaje(`Editando: ${p.nombre}`);
  }

  async function eliminarProducto(id) {
    if (!confirm("¿Eliminar este producto del catalogo?")) return;
    const res = await fetch(`${API_PUBLIC}/productos/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    if (res.status === 204) {
      setMensaje("Producto eliminado correctamente (204 No Content).");
      cargarDatos();
    } else {
      const data = await res.json().catch(() => ({}));
      setMensaje(`Error: ${data.error || "No autorizado"}`);
    }
  }

  async function descargarStream(ruta, nombreArchivo) {
    const res = await fetch(`${API_PUBLIC}${ruta}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    if (!res.ok) {
      setMensaje("No se pudo descargar el reporte por stream.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombreArchivo;
    a.click();
    URL.revokeObjectURL(url);
    setMensaje(`Descarga por stream completada: ${nombreArchivo}`);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-teal-700 font-semibold">
            ZONA PROTEGIDA · ROL ADMIN
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Panel de Administracion</h1>
        </div>

        {/* Botones de Streams (Sesion 03) */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => descargarStream("/reportes/productos/csv", "techstore-catalogo.csv")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-teal-700" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() =>
              descargarStream("/reportes/productos/csv?gzip=true", "techstore-catalogo.csv.gz")
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileArchive className="w-3.5 h-3.5 text-teal-700" />
            Exportar .csv.gz
          </button>
          <button
            type="button"
            onClick={() => descargarStream("/reportes/eventos/log", "eventos.log")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-teal-700" />
            Descargar logs
          </button>
        </div>
      </div>

      {mensaje && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900">
          {mensaje}
        </div>
      )}

      {/* Estado del servidor (Modulos nativos os / process - Sesion 02 y 08) */}
      {sistema && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Server className="w-3.5 h-3.5" /> Base de datos
            </p>
            <p className="text-sm font-semibold text-slate-900 mt-1">
              {sistema.baseDeDatos}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Entorno Node.js</p>
            <p className="text-sm font-mono font-semibold text-slate-900 mt-1">
              {sistema.sistema.nodeVersion} ({sistema.sistema.plataforma})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Memoria Heap</p>
            <p className="text-sm font-mono font-semibold text-slate-900 mt-1">
              {sistema.sistema.memoriaHeapMB} MB
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Uptime API</p>
            <p className="text-sm font-mono font-semibold text-slate-900 mt-1">
              {sistema.sistema.uptimeSegundos}s
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Formulario Crear Producto */}
        <form
          onSubmit={crearProducto}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              {editandoId ? (
                <Pencil className="w-4 h-4 text-teal-700" />
              ) : (
                <Plus className="w-4 h-4 text-teal-700" />
              )}
              {editandoId ? "Editar producto" : "Nuevo producto"}
            </h2>
            {editandoId && (
              <button
                type="button"
                onClick={() => {
                  setEditandoId(null);
                  setForm({
                    nombre: "",
                    descripcion: "",
                    precio: "",
                    categoria: "Perifericos",
                    stock: "10",
                    destacado: true,
                  });
                }}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nombre</label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Microfono USB Condensador"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Precio (S/)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Stock</label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Categoria
            </label>
            <select
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Perifericos">Perifericos</option>
              <option value="Monitores">Monitores</option>
              <option value="Audio">Audio</option>
              <option value="Componentes">Componentes</option>
              <option value="Accesorios">Accesorios</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Descripcion
            </label>
            <textarea
              rows={2}
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              placeholder="Caracteristicas principales..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Upload className="w-3.5 h-3.5" /> Imagen del producto (opcional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setArchivoImagen(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-teal-700 transition cursor-pointer"
          >
            {editandoId ? "Actualizar producto" : "Guardar producto"}
          </button>
        </form>

        {/* Tabla de Productos */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Inventario ({productos.length})
            </h2>
          </div>

          {cargando ? (
            <p className="p-6 text-sm text-slate-500">Cargando inventario...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Producto</th>
                    <th className="px-4 py-3">Categoria</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Accion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productos.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{p.nombre}</p>
                        <p className="text-xs font-mono text-slate-400">{p.sku}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{p.categoria}</td>
                      <td className="px-4 py-3.5 font-mono font-medium">
                        {formatearPrecio(p.precio)}
                      </td>
                      <td className="px-4 py-3.5 font-mono">{p.stock}</td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => seleccionarParaEditar(p)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-teal-700 hover:bg-teal-50 cursor-pointer mr-1"
                          title="Editar producto"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarProducto(p._id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Gestion de Pedidos de Clientes */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Pedidos de clientes ({pedidos.length})
          </h2>
        </div>

        {pedidos.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            Aun no hay pedidos registrados en la tienda.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Cliente</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pedidos.map((ped) => (
                  <tr key={ped._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{ped.usuarioNombre}</p>
                      <p className="text-xs text-slate-500">{ped.usuarioEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {ped.items.map((i, idx) => (
                        <div key={idx}>
                          {i.cantidad}x {i.nombre}
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-900">
                      {formatearPrecio(ped.total)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={ped.estado}
                        onChange={(e) => cambiarEstadoPedido(ped._id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white cursor-pointer"
                      >
                        <option value="pendiente">pendiente</option>
                        <option value="confirmado">confirmado</option>
                        <option value="enviado">enviado</option>
                        <option value="entregado">entregado</option>
                        <option value="cancelado">cancelado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
