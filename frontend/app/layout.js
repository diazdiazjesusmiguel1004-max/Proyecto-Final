import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoogleTags from "@/components/GoogleTags";

export const metadata = {
  metadataBase: new URL(
    process.env.NEXTAUTH_URL || "https://frontend-ashy-omega-xrkjafuru8.vercel.app"
  ),
  title: {
    default: "TechStore | Hardware y Perifericos de Precision",
    template: "%s | TechStore",
  },
  description:
    "Tienda especializada en teclados mecanicos, monitores 4K calibrados, audio de estudio y perifericos para profesionales en Peru.",
  keywords: [
    "TechStore",
    "teclados mecanicos",
    "monitores 4K",
    "perifericos",
    "hardware Peru",
  ],
  openGraph: {
    title: "TechStore | Hardware y Perifericos de Precision",
    description:
      "Equipa tu escritorio con teclados mecanicos, monitores 4K y perifericos seleccionados con envio en Peru.",
    type: "website",
    locale: "es_PE",
    siteName: "TechStore",
    images: [{ url: "/images/teclado.svg", width: 400, height: 280, alt: "TechStore" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TechStore | Hardware y Perifericos de Precision",
    description: "Teclados mecanicos, monitores 4K y perifericos ergonomicos.",
  },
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
