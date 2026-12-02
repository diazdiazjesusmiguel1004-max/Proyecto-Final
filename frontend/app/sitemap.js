import { API_SERVER } from "@/lib/api";

const BASE_URL =
  process.env.NEXTAUTH_URL || "https://frontend-ashy-omega-xrkjafuru8.vercel.app";

// Sitemap XML dinamico generado desde los productos reales en MongoDB (Lab 14 - SEO)
export default async function sitemap() {
  const rutasEstaticas = ["", "/productos", "/nosotros", "/contacto", "/login"].map(
    (ruta) => ({
      url: `${BASE_URL}${ruta}`,
      lastModified: new Date(),
      changeFrequency: ruta === "/productos" ? "daily" : "weekly",
      priority: ruta === "" ? 1.0 : 0.8,
    })
  );

  try {
    const res = await fetch(`${API_SERVER}/productos?limit=100`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return rutasEstaticas;
    const data = await res.json();
    const rutasProductos = (data.datos || []).map((p) => ({
      url: `${BASE_URL}/productos/${p._id}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    }));
    return [...rutasEstaticas, ...rutasProductos];
  } catch {
    return rutasEstaticas;
  }
}
