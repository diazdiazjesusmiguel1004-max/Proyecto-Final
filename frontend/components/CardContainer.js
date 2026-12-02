// Contenedor reutilizable con props.children (Lab 11 - Componentes y Estilizacion)
export default function CardContainer({ children, titulo, subtitulo, className = "" }) {
  return (
    <section
      className={`bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 ${className}`}
    >
      {(titulo || subtitulo) && (
        <div className="mb-5 pb-4 border-b border-slate-100">
          {titulo && <h2 className="text-lg font-bold text-slate-900">{titulo}</h2>}
          {subtitulo && <p className="text-sm text-slate-500 mt-1">{subtitulo}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
