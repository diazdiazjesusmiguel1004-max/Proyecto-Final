import CredentialsProvider from "next-auth/providers/credentials";
import { API_SERVER } from "./api";

// Configuracion central de NextAuth.js con cookies httpOnly y roles (Sesion 13)
export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credenciales TechStore",
      credentials: {
        email: { label: "Correo", type: "email" },
        clave: { label: "Contrasena", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.clave) return null;

        try {
          const res = await fetch(`${API_SERVER}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              clave: credentials.clave,
            }),
          });

          if (!res.ok) return null;
          const data = await res.json();

          if (data?.usuario && data?.token) {
            return {
              id: data.usuario.id,
              name: data.usuario.nombre,
              email: data.usuario.email,
              rol: data.usuario.rol,
              accessToken: data.token,
            };
          }
          return null;
        } catch (err) {
          console.error("[NextAuth] Error conectando con backend:", err.message);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60, // 1 hora, alineado con el JWT de Express
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.rol = user.rol;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.rol = token.rol;
      }
      session.accessToken = token.accessToken;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET || "techstore-nextauth-secret-tecsup-2026",
};
