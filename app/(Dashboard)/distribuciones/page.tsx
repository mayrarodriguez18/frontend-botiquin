"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import {
  distribucionesService,
  type Distribucion,
  type DistribucionItem,
} from "@/services/distribuciones.service";
import { PackageCheck, PackageX, Truck } from "lucide-react";

type Decision = {
  estado: "" | "ACEPTADO" | "RECHAZADO";
  motivo_rechazo: "" | "MEDICAMENTO" | "CANTIDAD" | "OTRO";
  observacion: string;
};

const decisionVacia: Decision = {
  estado: "",
  motivo_rechazo: "",
  observacion: "",
};

function colorEstado(estado: string) {
  if (estado === "ACEPTADA" || estado === "ACEPTADO") return "bg-emerald-100 text-emerald-700";
  if (estado === "RECHAZADA" || estado === "RECHAZADO") return "bg-red-100 text-red-700";
  if (estado === "PARCIAL") return "bg-violet-100 text-violet-700";
  return "bg-amber-100 text-amber-700";
}

export default function DistribucionesPage() {
  const { isAdminGeneral } = useAuth();
  const [distribuciones, setDistribuciones] = useState<Distribucion[]>([]);
  const [decisiones, setDecisiones] = useState<Record<number, Decision>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const cargar = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await distribucionesService.findAll();
      setDistribuciones(Array.isArray(data) ? data : []);
      setDecisiones({});
    } catch (e: any) {
      setError(e?.message || "No se pudieron cargar las distribuciones.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const actualizarDecision = (id: number, cambios: Partial<Decision>) => {
    setDecisiones((prev) => ({
      ...prev,
      [id]: { ...decisionVacia, ...prev[id], ...cambios },
    }));
  };

  const puedeConfirmar = (dist: Distribucion) =>
    dist.items.every((item) => {
      const decision = decisiones[item.id_item_distribucion];
      return (
        decision?.estado &&
        (decision.estado !== "RECHAZADO" || decision.motivo_rechazo)
      );
    });

  const handleConfirmar = async (dist: Distribucion) => {
    setError("");
    setExito("");

    if (!puedeConfirmar(dist)) {
      setError("Revisa todos los medicamentos e indica el motivo de los rechazos.");
      return;
    }

    try {
      setSaving(true);
      await distribucionesService.responder(dist.id_distribucion, {
        items: dist.items.map((item: DistribucionItem) => {
          const decision = decisiones[item.id_item_distribucion];
          return {
            id_item_distribucion: item.id_item_distribucion,
            estado: decision.estado as "ACEPTADO" | "RECHAZADO",
            motivo_rechazo: decision.motivo_rechazo || undefined,
            observacion: decision.observacion || undefined,
          };
        }),
      });
      setExito("Respuesta enviada correctamente.");
      await cargar();
    } catch (e: any) {
      setError(e?.message || "No se pudo registrar la respuesta.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 p-8 pt-6 space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">
          {isAdminGeneral ? "Seguimiento de distribuciones" : "Distribuciones recibidas"}
        </h2>
        <p className="text-slate-500">
          {isAdminGeneral
            ? "Consulta el estado de los envíos confirmados por cada centro."
            : "Revisa cada medicamento recibido y confirma si es correcto."}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}
      {exito && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{exito}</div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500 animate-pulse">Cargando distribuciones...</p>
      ) : distribuciones.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="p-10 text-center text-slate-400">
            No hay distribuciones registradas.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {distribuciones.map((dist) => (
            <Card key={dist.id_distribucion} className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/60 border-b flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base text-slate-700">
                  <Truck className="h-4 w-4 text-sky-600" />
                  Distribución #{dist.id_distribucion}
                  <span className="text-xs font-normal text-slate-500">
                    {dist.centroOrigen?.nombre || `Centro ${dist.id_centro_origen ?? "?"}`} →{" "}
                    {dist.centroDestino?.nombre || `Centro ${dist.id_centro_destino}`}
                  </span>
                </CardTitle>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colorEstado(dist.estado)}`}>
                  {dist.estado}
                </span>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <p className="text-xs text-slate-400">
                  Enviada: {new Date(dist.fecha_envio).toLocaleString()}
                </p>

                <div className="overflow-x-auto rounded-lg border border-slate-100">
                  <table className="w-full text-sm text-left text-slate-600">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-semibold">
                      <tr>
                        <th className="p-3">Medicamento</th>
                        <th className="p-3">Lote</th>
                        <th className="p-3">Cantidad</th>
                        <th className="p-3">Estado</th>
                        {dist.estado === "PENDIENTE" && !isAdminGeneral && (
                          <th className="p-3">Tu respuesta</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dist.items.map((item) => {
                        const decision = decisiones[item.id_item_distribucion] ?? decisionVacia;
                        return (
                          <tr key={item.id_item_distribucion}>
                            <td className="p-3 font-medium text-slate-800">
                              {item.nombre_medicamento || "Medicamento"}
                            </td>
                            <td className="p-3">{item.codigo_lote || "N/A"}</td>
                            <td className="p-3">{item.cantidad_enviada} u.</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colorEstado(item.estado)}`}>
                                {item.estado}
                              </span>
                              {item.motivo_rechazo && (
                                <p className="mt-1 text-xs text-red-600">
                                  Motivo: {item.motivo_rechazo}
                                </p>
                              )}
                            </td>
                            {dist.estado === "PENDIENTE" && !isAdminGeneral && (
                              <td className="p-3 space-y-2">
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    className="bg-emerald-600 hover:bg-emerald-700"
                                    onClick={() =>
                                      actualizarDecision(item.id_item_distribucion, {
                                        estado: "ACEPTADO",
                                        motivo_rechazo: "",
                                      })
                                    }
                                  >
                                    <PackageCheck className="h-4 w-4" /> Correcto
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      actualizarDecision(item.id_item_distribucion, {
                                        estado: "RECHAZADO",
                                      })
                                    }
                                  >
                                    <PackageX className="h-4 w-4" /> Rechazar
                                  </Button>
                                </div>

                                {decision.estado === "RECHAZADO" && (
                                  <div className="flex flex-wrap gap-2">
                                    <select
                                      className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                                      value={decision.motivo_rechazo}
                                      onChange={(e) =>
                                        actualizarDecision(item.id_item_distribucion, {
                                          motivo_rechazo: e.target.value as Decision["motivo_rechazo"],
                                        })
                                      }
                                    >
                                      <option value="">Motivo...</option>
                                      <option value="MEDICAMENTO">No es el medicamento</option>
                                      <option value="CANTIDAD">Cantidad incorrecta</option>
                                      <option value="OTRO">Otro</option>
                                    </select>
                                    <Input
                                      className="w-40 h-8 text-xs"
                                      placeholder="Observación"
                                      value={decision.observacion}
                                      onChange={(e) =>
                                        actualizarDecision(item.id_item_distribucion, {
                                          observacion: e.target.value,
                                        })
                                      }
                                    />
                                  </div>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {dist.estado === "PENDIENTE" && !isAdminGeneral && (
                  <div className="flex justify-end">
                    <Button
                      onClick={() => handleConfirmar(dist)}
                      disabled={saving || !puedeConfirmar(dist)}
                      className="bg-sky-700 hover:bg-sky-800"
                    >
                      {saving ? "Enviando..." : "Confirmar recepción"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
