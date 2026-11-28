import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoogleTags from "@/components/GoogleTags";

export const metadata = {
  title: "TechStore | Hardware y Perifericos de Precision",
  description:
    "Tienda especializada en teclados mecanicos, monitores calibrados, audio de estudio y perifericos para profesionales en Peru.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col">
        <GoogleTags />
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
