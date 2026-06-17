"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { inventarioService } from "@/services/inventario.service";
import type { InventarioItem } from "@/services/lotes.service";

export default function InventarioPage() {
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const obtenerInventario = async () => {
    try {
      const data = await inventarioService.findAll();
      setInventario(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      console.error("Error al cargar inventario:", e);
      setError("No se pudo conectar con el backend. Verifica que el servidor de la API esté activo.");
    }
  };

  useEffect(() => {
    obtenerInventario();
  }, []);

  return (
    <div className="flex-1 p-8 pt-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">
          Inventario Central
        </h2>
      </div>

      <div className="grid gap-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg text-slate-700">Existencias Actuales</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            ) : (
              <DataTable
                data={inventario}
                columns={[
                  { header: 'Medicamento', accessor: (i: InventarioItem) => i.lote?.medicamento?.nombre || "N/A" },
                  { header: 'Lote', accessor: (i: InventarioItem) => i.lote?.codigo_lote || "N/A" },
                  { header: 'Centro', accessor: (i: InventarioItem) => i.centro?.nombre || "N/A" },
                  { header: 'Stock', accessor: (i: InventarioItem) => <span className="font-bold text-emerald-700">{i.stock_actual} unidades</span> },
                ]}
                searchPlaceholder="Buscar medicamento..."
                searchField={(i: InventarioItem) => i.lote?.medicamento?.nombre || ""}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
