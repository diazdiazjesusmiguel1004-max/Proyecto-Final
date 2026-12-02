import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { API_SERVER } from "./api";

const OAUTH_SYNC_SECRET =
  process.env.OAUTH_SYNC_SECRET || "techstore-oauth-sync-secret-2026";

// Configuracion de NextAuth.js con Google, GitHub (si estan configurados) y Credenciales (Sesion 13)
const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    })
  );
}

providers.push(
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
  })
);

export const authOptions = {
  providers,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60, // 1 hora
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // Login con Google o GitHub: sincronizamos el usuario en la BD del backend y obtenemos JWT
      if (account && (account.provider === "google" || account.provider === "github")) {
        try {
          const res = await fetch(`${API_SERVER}/auth/oauth`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-oauth-secret": OAUTH_SYNC_SECRET,
            },
            body: JSON.stringify({
              nombre: user?.name || token.name,
              email: user?.email || token.email,
              proveedor: account.provider,
              avatar: user?.image || token.picture || "",
            }),
          });
          if (res.ok) {
            const data = await res.json();
            token.id = data.usuario.id;
            token.rol = data.usuario.rol;
            token.accessToken = data.token;
            token.proveedor = account.provider;
            return token;
          }
        } catch (err) {
          console.error("[NextAuth] Error sincronizando OAuth:", err.message);
        }
        token.rol = token.rol || "usuario";
        token.proveedor = account.provider;
        return token;
      }

      // Login clasico con correo y contrasena
      if (user) {
        token.id = user.id;
        token.rol = user.rol;
        token.accessToken = user.accessToken;
        token.proveedor = "local";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.rol = token.rol || "usuario";
        session.user.proveedor = token.proveedor || "local";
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
