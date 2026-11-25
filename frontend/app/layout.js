import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "TechStore | Hardware y Perifericos para Desarrolladores",
  description:
    "Tienda online full-stack construida con Node.js, Express, Mongoose, JWT, Streams y Next.js App Router — Proyecto Final Tecsup.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
