import type { Medicamento } from "@/services/medicamentos.service";

interface MedicamentoListProps {
  medicamentos: Medicamento[];
}

export default function MedicamentoList({ medicamentos }: MedicamentoListProps) {
  if (medicamentos.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
        No hay medicamentos registrados todavía.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-slate-600 font-medium">
          <tr>
            <th className="p-4">ID</th>
            <th className="p-4">Medicamento</th>
            <th className="p-4">Componente activo</th>
            <th className="p-4">Concentración</th>
            <th className="p-4">Categoría</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {medicamentos.map((med) => (
            <tr key={med.id_medicamento} className="hover:bg-slate-50">
              <td className="p-4 text-slate-400">{med.id_medicamento}</td>
              <td className="p-4 font-medium text-slate-800">{med.nombre}</td>
              <td className="p-4 text-slate-500">{med.componente_activo}</td>
              <td className="p-4">
                <span className="inline-block bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                  {med.concentracion}
                </span>
              </td>
              <td className="p-4 text-slate-500">{med.categoria?.nombre || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
