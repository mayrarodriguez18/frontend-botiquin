"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { centrosService, type CentroSalud } from "@/services/centros.service";
import { inventarioService } from "@/services/inventario.service";
import { lotesService, type InventarioItem } from "@/services/lotes.service";
import { Send, Truck } from "lucide-react";

export default function DistribucionPage() {
  const [centros, setCentros] = useState<CentroSalud[]>([]);
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [centroDestino, setCentroDestino] = useState("");
  const [cantidades, setCantidades] = useState<Record<number, string>>({});
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);
      const [centrosData, inventarioData] = await Promise.all([
        centrosService.findAll(),
        inventarioService.findAll(),
      ]);
      setCentros(Array.isArray(centrosData) ? centrosData : []);
      setInventario(Array.isArray(inventarioData) ? inventarioData : []);
    } catch (e: any) {
      console.error("Error al cargar datos:", e);
      setError(e?.message || "No se pudo cargar la información.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const stockDisponible = inventario.filter(
    (i) => i.estado !== "VENCIDO" && i.stock_actual > 0
  );

  const totalSeleccionado = Object.values(cantidades)
    .map((v) => parseInt(v, 10) || 0)
    .reduce((a, b) => a + b, 0);

  const itemsSeleccionados = stockDisponible
    .filter((i) => (parseInt(cantidades[i.id_inventario], 10) || 0) > 0)
    .map((i) => ({
      id_inventario: i.id_inventario,
      cantidad: parseInt(cantidades[i.id_inventario], 10) || 0,
    }));

  const handlePrepararEnvio = () => {
    setError(null);
    setExito(null);

    if (itemsSeleccionados.length === 0) {
      setError("Ingresa al menos un medicamento con cantidad mayor a 0.");
      return;
    }

    setCentroDestino("");
    setDialogOpen(true);
  };

  const handleConfirmarEnvio = async () => {
    setError(null);
    setExito(null);

    if (!centroDestino) {
      setError("Selecciona el centro de salud destino.");
      return;
    }

    try {
      setEnviando(true);
      await lotesService.distribuir({
        id_centro_destino: Number(centroDestino),
        items: itemsSeleccionados,
      });
      setExito("Distribución enviada. Queda pendiente de confirmación por el admin médico del centro seleccionado.");
      setDialogOpen(false);
      setCentroDestino("");
      setCantidades({});
      await cargarDatos();
    } catch (e: any) {
      console.error("Error al distribuir:", e);
      setError(e?.message || "No se pudo realizar la distribución.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex-1 p-8 pt-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">
            Distribución de Medicamentos
          </h2>
          <p className="text-slate-500">
            Envía medicamentos desde el inventario central hacia un centro de salud.
          </p>
        </div>
      </div>

      <Card className="shadow-sm border-slate-200">
        <CardHeader className="bg-slate-50/50 border-b flex-row items-center justify-between">
          <CardTitle className="text-lg text-slate-700">Stock disponible para distribuir</CardTitle>
          <span className="text-sm text-slate-500">
            {totalSeleccionado} unidades seleccionadas
          </span>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
          )}
          {exito && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{exito}</div>
          )}

          {cargando ? (
            <p className="text-sm text-slate-500 animate-pulse">Cargando inventario...</p>
          ) : stockDisponible.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No hay medicamentos con stock disponible.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="w-full text-left border-collapse text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-xs border-b border-slate-200">
                  <tr>
                    <th className="p-4">Medicamento</th>
                    <th className="p-4">Lote</th>
                    <th className="p-4">Vencimiento</th>
                    <th className="p-4">Centro origen</th>
                    <th className="p-4">Disponible</th>
                    <th className="p-4">Cantidad a enviar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockDisponible.map((item) => (
                    <tr key={item.id_inventario} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-medium text-slate-800">
                        {item.lote?.medicamento?.nombre || "N/A"}
                      </td>
                      <td className="p-4">{item.lote?.codigo_lote || "N/A"}</td>
                      <td className="p-4">
                        {item.lote?.fecha_vencimiento
                          ? new Date(item.lote.fecha_vencimiento).toLocaleDateString()
                          : "N/A"}
                      </td>
                      <td className="p-4">{item.centro?.nombre || "N/A"}</td>
                      <td className="p-4">
                        <span className="font-bold text-emerald-700">{item.stock_actual} u.</span>
                      </td>
                      <td className="p-4">
                        <Input
                          type="number"
                          min={0}
                          max={item.stock_actual}
                          placeholder="0"
                          className="w-28"
                          value={cantidades[item.id_inventario] || ""}
                          onChange={(e) =>
                            setCantidades((prev) => ({
                              ...prev,
                              [item.id_inventario]: e.target.value,
                            }))
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end pt-5">
            <Button
              onClick={handlePrepararEnvio}
              disabled={enviando || cargando}
              className="gap-2 bg-sky-700 hover:bg-sky-800"
            >
              <Send className="h-4 w-4" />
              Enviar distribución
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-sky-600" />
              ¿A qué centro de salud se enviará?
            </DialogTitle>
            <DialogDescription>
              Selecciona el centro destino para enviar {totalSeleccionado} unidad(es).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label>Centro de salud destino</Label>
            <Select value={centroDestino} onValueChange={setCentroDestino}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar centro de salud..." />
              </SelectTrigger>
              <SelectContent>
                {centros.map((c) => (
                  <SelectItem key={c.id_centro} value={String(c.id_centro)}>
                    {c.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={enviando}>
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmarEnvio}
              disabled={enviando || !centroDestino}
              className="gap-2 bg-sky-700 hover:bg-sky-800"
            >
              <Send className="h-4 w-4" />
              {enviando ? "Enviando..." : "Confirmar envío"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
