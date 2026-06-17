"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { reportesService, type ResumenReportes, type LoteReporte, type StockGeneralItem, type StockPorCentroItem } from "@/services/reportes.service";
import { centrosService, type CentroSalud } from "@/services/centros.service";
import { AlertTriangle, Package, Clock, BarChart, Download } from "lucide-react";

function getStatusColor(dias: number) {
  if (dias < 0) return "bg-red-100 text-red-700 border-red-200";
  if (dias <= 30) return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-emerald-100 text-emerald-700 border-emerald-200";
}

function getStatusLabel(dias: number) {
  if (dias < 0) return "Vencido";
  if (dias === 0) return "Vence hoy";
  if (dias <= 30) return `Vence en ${dias} día${dias !== 1 ? "s" : ""}`;
  return "Válido";
}

export default function ReportesPage() {
  const [resumen, setResumen] = useState<ResumenReportes | null>(null);
  const [proximos, setProximos] = useState<LoteReporte[]>([]);
  const [vencidos, setVencidos] = useState<LoteReporte[]>([]);
  const [stockGeneral, setStockGeneral] = useState<StockGeneralItem[]>([]);
  const [centros, setCentros] = useState<CentroSalud[]>([]);
  const [centroSeleccionado, setCentroSeleccionado] = useState<string>("");
  const [stockPorCentro, setStockPorCentro] = useState<StockPorCentroItem[]>([]);
  const [tab, setTab] = useState<"resumen" | "proximos" | "vencidos" | "stock">("resumen");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        reportesService.getResumen().then(setResumen).catch(() => null),
        reportesService.getProximosAVencer(30).then(setProximos).catch(() => null),
        reportesService.getVencidos().then(setVencidos).catch(() => null),
        centrosService.findAll().then(setCentros).catch(() => null),
      ]);
      reportesService.getStockGeneral().then(setStockGeneral).catch(() => null);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (centroSeleccionado) {
      reportesService.getStockPorCentro(Number(centroSeleccionado)).then(setStockPorCentro);
    }
  }, [centroSeleccionado]);

  const handleExportCSV = () => {
    const rows = [["Medicamento", "Stock Total", "Lotes"]];
    stockGeneral.forEach((item) => {
      rows.push([item.nombre, String(item.total), item.lotes.map((l) => l.codigo_lote).join("; ")]);
    });
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stock-general.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-400 animate-pulse">Cargando reportes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Reportes</h2>
        <div className="flex gap-2">
          <Select value={tab} onValueChange={(v: any) => setTab(v)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="resumen">Resumen General</SelectItem>
              <SelectItem value="proximos">Próximos a vencer</SelectItem>
              <SelectItem value="vencidos">Vencidos</SelectItem>
              <SelectItem value="stock">Stock General</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tab: Resumen */}
      {tab === "resumen" && resumen && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Total Lotes</CardTitle>
              <Package className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{resumen.totalLotes}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-amber-600">Por vencer</CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-amber-600">{resumen.porVencer}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-red-600">Vencidos</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">{resumen.vencidos}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-emerald-600">Stock Total</CardTitle>
              <BarChart className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-emerald-600">{resumen.totalStock} u.</p>
            </CardContent>
          </Card>
          {/* Resumen visual */}
          <Card className="md:col-span-4">
            <CardHeader>
              <CardTitle className="text-lg">Estado de Lotes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 items-center">
                <div className="h-4 bg-emerald-500 rounded" style={{ width: `${(resumen.validos / Math.max(resumen.totalLotes, 1)) * 100}%` }} />
                <div className="h-4 bg-amber-500 rounded" style={{ width: `${(resumen.porVencer / Math.max(resumen.totalLotes, 1)) * 100}%` }} />
                <div className="h-4 bg-red-500 rounded" style={{ width: `${(resumen.vencidos / Math.max(resumen.totalLotes, 1)) * 100}%` }} />
              </div>
              <div className="flex gap-6 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-emerald-500" /> Válidos ({resumen.validos})</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-amber-500" /> Por vencer ({resumen.porVencer})</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-red-500" /> Vencidos ({resumen.vencidos})</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab: Próximos a vencer */}
      {tab === "proximos" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              Lotes próximos a vencer (30 días)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {proximos.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No hay lotes próximos a vencer.</p>
            ) : (
              <div className="space-y-2">
                {proximos.map((lote) => {
                  const hoy = new Date();
                  hoy.setHours(0, 0, 0, 0);
                  const venc = new Date(lote.fecha_vencimiento);
                  const dias = Math.ceil((venc.getTime() - hoy.getTime()) / 86400000);
                  return (
                    <div key={lote.id_lote} className={`rounded-lg border p-4 ${getStatusColor(dias)}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{lote.medicamento?.nombre || "N/A"}</p>
                          <p className="text-sm opacity-75">Lote: {lote.codigo_lote} | Vence: {venc.toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-bold">{lote.cantidad} u.</span>
                          <p className="text-xs font-semibold">{getStatusLabel(dias)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab: Vencidos */}
      {tab === "vencidos" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Lotes vencidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vencidos.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No hay lotes vencidos.</p>
            ) : (
              <div className="space-y-2">
                {vencidos.map((lote) => {
                  const venc = new Date(lote.fecha_vencimiento);
                  const hoy = new Date();
                  hoy.setHours(0, 0, 0, 0);
                  const diasVencido = Math.floor((hoy.getTime() - venc.getTime()) / 86400000);
                  return (
                    <div key={lote.id_lote} className="rounded-lg border border-red-200 bg-red-50 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-red-800">{lote.medicamento?.nombre || "N/A"}</p>
                          <p className="text-sm text-red-600">Lote: {lote.codigo_lote} | Venció: {venc.toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-bold text-red-700">{lote.cantidad} u.</span>
                          <p className="text-xs font-semibold text-red-600">{diasVencido} día{diasVencido !== 1 ? "s" : ""} vencido</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab: Stock General */}
      {tab === "stock" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Stock General por Medicamento</h3>
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
              <Download className="h-4 w-4" />
              Exportar CSV
            </Button>
          </div>
          <Card>
            <CardContent className="pt-6">
              {stockGeneral.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No hay stock registrado.</p>
              ) : (
                <div className="space-y-3">
                  {stockGeneral.map((item) => (
                    <div key={item.id_medicamento} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-slate-800">{item.nombre}</p>
                        <span className="text-lg font-bold text-emerald-700">{item.total} u.</span>
                      </div>
                      <div className="space-y-1">
                        {item.lotes.map((lote) => (
                          <div key={lote.id_inventario} className="flex items-center justify-between text-sm text-slate-500 bg-slate-50 rounded px-3 py-1.5">
                            <span>Lote: {lote.codigo_lote}</span>
                            <span>{lote.centro}</span>
                            <span className="font-medium">{lote.stock} u.</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stock por centro */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Stock por Centro de Salud</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={centroSeleccionado} onValueChange={setCentroSeleccionado}>
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue placeholder="Seleccionar centro..." />
                </SelectTrigger>
                <SelectContent>
                  {centros.map((c) => (
                    <SelectItem key={c.id_centro} value={String(c.id_centro)}>{c.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {centroSeleccionado && stockPorCentro.length === 0 && (
                <p className="text-sm text-slate-400">No hay inventario para este centro.</p>
              )}
              {stockPorCentro.length > 0 && (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 font-medium">
                      <tr>
                        <th className="p-3">Medicamento</th>
                        <th className="p-3">Lote</th>
                        <th className="p-3">Vencimiento</th>
                        <th className="p-3">Stock</th>
                        <th className="p-3">Alerta</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {stockPorCentro.map((item) => (
                        <tr key={item.id_inventario} className="hover:bg-slate-50">
                          <td className="p-3 font-medium">{item.medicamento}</td>
                          <td className="p-3 text-slate-500">{item.codigo_lote}</td>
                          <td className="p-3">{new Date(item.fecha_vencimiento).toLocaleDateString()}</td>
                          <td className="p-3">
                            <span className={`font-bold ${item.stock_actual <= item.stock_minimo_alerta ? "text-red-600" : "text-emerald-700"}`}>
                              {item.stock_actual} u.
                            </span>
                          </td>
                          <td className="p-3 text-slate-500">{item.stock_minimo_alerta} u.</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
