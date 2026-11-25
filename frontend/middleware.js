import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Guardia de la puerta para rutas privadas y roles (Sesion 13)
export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const rol = req.nextauth.token?.rol;

    // Si intenta entrar a /admin sin rol admin, lo redirige a /panel
    if (pathname.startsWith("/admin") && rol !== "admin") {
      return NextResponse.redirect(new URL("/panel", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/panel/:path*", "/admin/:path*", "/pedidos/:path*"],
};
