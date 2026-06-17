"use client";

import { useEffect, useState } from "react";
import LoteForm, { LoteFormState } from "@/components/lotes/LoteForm";
import LoteList from "@/components/lotes/LoteList";
import { Menu } from "@/components/ui/menu";
import { useAuth } from "@/context/AuthContext";
import { lotesService, type Lote } from "@/services/lotes.service";
import { medicamentosService, type Medicamento } from "@/services/medicamentos.service";

export default function LotesPage() {
  const { user } = useAuth();
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "expiring" | "expired">("all");
  const [form, setForm] = useState<LoteFormState>({
    codigo_lote: "",
    fecha_vencimiento: "",
    id_medicamento: "",
    cantidad: "",
  });

  const obtenerLotes = async () => {
    try {
      setFetching(true);
      setError("");
      const data = await lotesService.findAll();
      setLotes(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Error al cargar lotes");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    obtenerLotes();
    medicamentosService.findAll().then(setMedicamentos).catch(console.error);
  }, []);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const fechaSeleccionada = new Date(form.fecha_vencimiento);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (Number.isNaN(fechaSeleccionada.getTime())) {
      setError("Ingresa una fecha de vencimiento válida.");
      return;
    }

    if (fechaSeleccionada <= hoy) {
      setError("La fecha de vencimiento ya pasó o es hoy. Selecciona una fecha futura.");
      return;
    }

    setLoading(true);
    try {
      await lotesService.registrarIngreso({
        codigo_lote: form.codigo_lote,
        fecha_vencimiento: form.fecha_vencimiento,
        id_medicamento: Number(form.id_medicamento),
        cantidad: Number(form.cantidad),
        id_centro: user?.id_centro ?? 1,
      });
      setForm({ codigo_lote: "", fecha_vencimiento: "", id_medicamento: "", cantidad: "" });
      obtenerLotes();
    } catch (err: any) {
      setError(err?.message || "Error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const updateFormField = (field: keyof LoteFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const visibleLotes = lotes.filter((lote) => {
    const fecha = new Date(lote.fecha_vencimiento);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const dias = Math.ceil((fecha.getTime() - hoy.getTime()) / 86400000);

    if (filter === "expiring") return dias >= 0 && dias <= 30;
    if (filter === "expired") return dias < 0;
    return true;
  });

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl font-bold">Gestión de Lotes</h2>
        <Menu
          label="Filtrar"
          current={filter === "all" ? "Todos" : filter === "expiring" ? "Por vencer" : "Vencidos"}
          items={[
            { value: "all", label: "Todos", onSelect: () => setFilter("all") },
            { value: "expiring", label: "Por vencer", onSelect: () => setFilter("expiring") },
            { value: "expired", label: "Vencidos", onSelect: () => setFilter("expired") },
          ]}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b px-6 py-5">
              <h3 className="text-lg font-semibold">Registrar Nuevo Lote</h3>
            </div>
            <div className="p-6">
              <LoteForm
                medicamentos={medicamentos}
                form={form}
                onChange={updateFormField}
                onSubmit={handleGuardar}
                loading={loading}
              />
            </div>
          </div>
        </div>
        <div className="lg:col-span-2">
          {fetching ? (
            <p className="text-sm text-slate-500 animate-pulse">Cargando lotes...</p>
          ) : (
            <LoteList lotes={visibleLotes} />
          )}
        </div>
      </div>
    </div>
  );
}