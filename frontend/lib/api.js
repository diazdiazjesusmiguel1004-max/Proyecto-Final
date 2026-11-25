// Helpers para consumir la API Express desde Server y Client Components (Sesion 10)
export const API_SERVER =
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export const API_PUBLIC =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export const BACKEND_ORIGIN =
  process.env.NEXT_PUBLIC_BACKEND_ORIGIN || "http://localhost:4000";

export function resolverImagen(ruta) {
  if (!ruta) return "/images/teclado.svg";
  if (ruta.startsWith("http://") || ruta.startsWith("https://")) return ruta;
  if (ruta.startsWith("/uploads/")) return `${BACKEND_ORIGIN}${ruta}`;
  return ruta;
}

export function formatearPrecio(valor) {
  return `S/ ${Number(valor || 0).toFixed(2)}`;
}
