import { DataTable } from "@/components/DataTable";

interface CentroSalud {
  id_centro: number;
  nombre: string;
  direccion: string;
}

interface CentroTableProps {
  centros: CentroSalud[];
}

export default function CentroTable({ centros }: CentroTableProps) {
  return (
    <DataTable
      columns={[
        { header: "ID", accessor: "id_centro" },
        { header: "Nombre del Establecimiento", accessor: "nombre" },
        { header: "Dirección", accessor: "direccion" },
      ]}
      data={centros}
      searchPlaceholder="Buscar centro..."
      searchField={(c: CentroSalud) => c.nombre}
    />
  );
}
