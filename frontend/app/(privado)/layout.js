// Grupo de rutas (privado) que no afecta la URL: /panel y /admin (Sesion 10)
export default function PrivadoLayout({ children }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">{children}</div>
  );
}
