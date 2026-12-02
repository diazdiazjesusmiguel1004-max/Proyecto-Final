import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-bold text-slate-900">
            Tech<span className="text-teal-700">Store</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Hardware y perifericos de precision · Lima, Peru
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <Link href="/productos" className="hover:text-teal-700">
            Catalogo
          </Link>
          <Link href="/nosotros" className="hover:text-teal-700">
            Nosotros
          </Link>
          <Link href="/contacto" className="hover:text-teal-700">
            Contacto
          </Link>
          <Link href="/carrito" className="hover:text-teal-700">
            Carrito
          </Link>
          <Link href="/panel" className="hover:text-teal-700">
            Mi Cuenta
          </Link>
        </div>
      </div>
    </footer>
  );
}
