import { NextResponse } from "next/server";
import { API_SERVER } from "@/lib/api";

// Endpoint dinamico integrado en Next.js App Router (Lab 12 - APIs Integradas)
export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const res = await fetch(`${API_SERVER}/productos/${id}`, { cache: "no-store" });
    if (res.status === 404) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
    }
    if (!res.ok) {
      return NextResponse.json({ error: "Error consultando producto" }, { status: 502 });
    }
    const producto = await res.json();
    return NextResponse.json(producto, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Servicio no disponible" }, { status: 503 });
  }
}
