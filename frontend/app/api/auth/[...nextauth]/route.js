import NextAuth from "next-auth";
import { authOptions } from "@/lib/authOptions";

// Route Handler integrado de NextAuth.js (Sesiones 12 y 13)
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
