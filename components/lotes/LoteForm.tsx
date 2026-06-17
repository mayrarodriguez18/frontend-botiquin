"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface MedicamentoOption {
  id_medicamento: number;
  nombre: string;
}

export interface LoteFormState {
  codigo_lote: string;
  fecha_vencimiento: string;
  id_medicamento: string;
  cantidad: string;
}

interface LoteFormProps {
  medicamentos: MedicamentoOption[];
  form: LoteFormState;
  onChange: (field: keyof LoteFormState, value: string) => void;
  onSubmit: (event: FormEvent) => void;
  loading: boolean;
}

export default function LoteForm({ medicamentos, form, onChange, onSubmit, loading }: LoteFormProps) {
  const fecha = form.fecha_vencimiento ? new Date(form.fecha_vencimiento) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = fecha ? Math.ceil((fecha.getTime() - today.getTime()) / 86400000) : null;
  const dateWarning = fecha
    ? diffDays! < 0
      ? "Fecha vencida. Elige una fecha futura."
      : diffDays! <= 30
      ? `Quedan ${diffDays} días hasta el vencimiento.`
      : ""
    : "";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Codigo del Lote</Label>
        <Input
          placeholder="Código del Lote"
          value={form.codigo_lote}
          onChange={(e) => onChange("codigo_lote", e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Medicamento</Label>
        <Select value={form.id_medicamento} onValueChange={(value) => onChange("id_medicamento", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar medicamento..." />
          </SelectTrigger>
          <SelectContent>
            {medicamentos.map((medicamento) => (
              <SelectItem key={medicamento.id_medicamento} value={String(medicamento.id_medicamento)}>
                {medicamento.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Cantidad</Label>
        <Input
          type="number"
          placeholder="Cantidad"
          value={form.cantidad}
          onChange={(e) => onChange("cantidad", e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Fecha de vencimiento</Label>
        <Input
          type="date"
          value={form.fecha_vencimiento}
          onChange={(e) => onChange("fecha_vencimiento", e.target.value)}
          required
        />
        {dateWarning ? (
          <p className={`text-sm ${diffDays! < 0 ? "text-red-600" : "text-amber-700"}`}>
            {dateWarning}
          </p>
        ) : null}
      </div>

      <Button type="submit" className="w-full bg-emerald-600" disabled={loading}>
        {loading ? "Guardando..." : "Confirmar Lote"}
      </Button>
    </form>
  );
}
