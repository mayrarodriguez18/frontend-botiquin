"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { movimientosService, type Movimiento } from "@/services/movimientos.service";
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

type TipoFiltro = "TODOS" | "ENTRADA" | "SALIDA";

export default function MovimientosPage() {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [tipo, setTipo] = useState<TipoFiltro>("TODOS");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const obtenerMovimientos = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await movimientosService.findAll();
      setMovimientos(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error("Error al cargar movimientos:", e);
      setError(e?.message || "No se pudo cargar el historial de movimientos.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    obtenerMovimientos();
  }, []);

  const filtrados = movimientos.filter((m) => tipo === "TODOS" || m.tipo_movimiento === tipo);

  const formatoFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="flex-1 p-8 pt-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">
            Entradas y Salidas de Medicamentos
          </h2>
          <p className="text-slate-500">Historial completo de movimientos del inventario.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={tipo} onValueChange={(v) => setTipo(v as TipoFiltro)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Todos</SelectItem>
              <SelectItem value="ENTRADA">Entradas</SelectItem>
              <SelectItem value="SALIDA">Salidas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="shadow-sm border-slate-200">
        <CardHeader className="bg-slate-50/50 border-b">
          <CardTitle className="text-lg text-slate-700">Historial de movimientos</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {cargando ? (
            <p className="text-sm text-slate-500 animate-pulse">Cargando movimientos...</p>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
          ) : (
            <DataTable
              data={filtrados}
              columns={[
                {
                  header: "Tipo",
                  accessor: (m: Movimiento) =>
                    m.tipo_movimiento === "ENTRADA" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <ArrowDownToLine className="h-3.5 w-3.5" />
                        Entrada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                        <ArrowUpFromLine className="h-3.5 w-3.5" />
                        Salida
                      </span>
                    ),
                },
                {
                  header: "Medicamento",
                  accessor: (m: Movimiento) => m.medicamento?.nombre || m.lote?.codigo_lote || "N/A",
                },
                {
                  header: "Lote",
                  accessor: (m: Movimiento) => m.lote?.codigo_lote || "N/A",
                },
                {
                  header: "Cantidad",
                  accessor: (m: Movimiento) => (
                    <span className="font-bold text-slate-800">{m.cantidad} u.</span>
                  ),
                },
                {
                  header: "Origen / Destino",
                  accessor: (m: Movimiento) => {
                    if (m.tipo_movimiento === "ENTRADA") {
                      return m.centroOrigen ? (
                        <span>
                          {m.centroOrigen.nombre} <span className="text-slate-400">→</span>{" "}
                          <span className="font-medium">{m.centro?.nombre || "N/A"}</span>
                        </span>
                      ) : (
                        <span className="font-medium">{m.centro?.nombre || "N/A"}</span>
                      );
                    }
                    return m.centroDestino ? (
                      <span>
                        <span className="font-medium">{m.centro?.nombre || "N/A"}</span>{" "}
                        <span className="text-slate-400">→</span> {m.centroDestino.nombre}
                      </span>
                    ) : (
                      <span className="font-medium">{m.centro?.nombre || "N/A"}</span>
                    );
                  },
                },
                {
                  header: "Realizado por",
                  accessor: (m: Movimiento) => m.usuario?.nombre_completo || "—",
                },
                {
                  header: "Fecha",
                  accessor: (m: Movimiento) => (
                    <span className="text-slate-500">{formatoFecha(m.fecha_movimiento)}</span>
                  ),
                },
              ]}
              searchPlaceholder="Buscar por medicamento..."
              searchField={(m: Movimiento) => m.medicamento?.nombre || ""}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}