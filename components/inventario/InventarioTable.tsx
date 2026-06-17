import { DataTable } from "@/components/DataTable";

interface InventarioItem {
  lote?: {
    medicamento?: {
      nombre: string;
    };
  };
  stock_actual: number;
}

interface InventarioTableProps {
  inventario: InventarioItem[];
}

export default function InventarioTable({ inventario }: InventarioTableProps) {
  return (
    <DataTable
      data={inventario}
      columns={[
        { header: 'Medicamento', accessor: (item: InventarioItem) => item.lote?.medicamento?.nombre || 'N/A' },
        { header: 'Stock', accessor: (item: InventarioItem) => <span className="font-bold text-emerald-700">{item.stock_actual} unidades</span> },
      ]}
      searchPlaceholder="Buscar medicamento..."
    />
  );
}
