import MedicamentoCard from "@/components/medicamentos/MedicamentoCard";

interface Medicamento {
  id_medicamento: number;
  nombre: string;
  componente_activo: string;
  concentracion: string;
  imagen?: string;
}

interface MedicamentoListProps {
  medicamentos: Medicamento[];
}

export default function MedicamentoList({ medicamentos }: MedicamentoListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {medicamentos.map((med) => (
        <MedicamentoCard key={med.id_medicamento} medicamento={med} />
      ))}
    </div>
  );
}
