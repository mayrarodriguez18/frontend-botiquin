interface MedicamentoCardProps {
  medicamento: {
    id_medicamento: number;
    nombre: string;
    componente_activo: string;
    concentracion: string;
    imagen?: string;
  };
}

export default function MedicamentoCard({ medicamento }: MedicamentoCardProps) {
  return (
    <div className="rounded-2xl bg-white shadow-sm relative p-4 border border-emerald-100 flex flex-col justify-between transition-transform active:scale-95">
      <div>
        <div className="w-full h-32 bg-emerald-50 rounded-xl flex items-center justify-center overflow-hidden mb-3">
          {medicamento.imagen ? (
            <img
              src={medicamento.imagen}
              alt={`Imagen de ${medicamento.nombre}`}
              className="w-full h-full object-cover"
              loading="eager"
            />
          ) : (
            <span className="text-4xl text-emerald-500">💊</span>
          )}
        </div>

        <div className="p-1 space-y-1">
          <h3 className="text-base font-bold text-gray-700 line-clamp-1">{medicamento.nombre}</h3>
          <p className="text-xs text-gray-400 line-clamp-1">{medicamento.componente_activo}</p>
          <div className="inline-block bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
            {medicamento.concentracion}
          </div>
        </div>
      </div>

      <button type="button" className="absolute top-3 right-3 drop-shadow-sm active:scale-90 transition-transform">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2"
          stroke="currentColor"
          className="w-7 h-7 bg-emerald-600 rounded-full text-white p-1"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
}
