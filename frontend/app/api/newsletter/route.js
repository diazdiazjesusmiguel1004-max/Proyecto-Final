import { NextResponse } from "next/server";

const suscriptores = [];

// API integrada GET y POST con NextResponse (Sesion 12)
export async function GET() {
  return NextResponse.json({ total: suscriptores.length });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Ingresa un correo electronico valido" },
        { status: 400 }
      );
    }

    if (!suscriptores.includes(email)) {
      suscriptores.push(email);
    }

    return NextResponse.json(
      { mensaje: "Suscripcion registrada correctamente", total: suscriptores.length },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON invalido" }, { status: 400 });
  }
}
