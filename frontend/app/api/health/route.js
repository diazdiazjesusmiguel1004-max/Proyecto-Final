import { NextResponse } from "next/server";
import { API_SERVER } from "@/lib/api";

// Route Handler integrado en Next.js (Sesion 12)
export async function GET() {
  let backendStatus = "desconectado";
  try {
    const res = await fetch(`${API_SERVER}/sistema/estado`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      backendStatus = `${data.estado} (${data.baseDeDatos})`;
    }
  } catch {
    backendStatus = "sin conexion con Express";
  }

  return NextResponse.json({
    frontend: "Next.js 15 App Router",
    estado: "operativo",
    backend: backendStatus,
    timestamp: new Date().toISOString(),
  });
}
