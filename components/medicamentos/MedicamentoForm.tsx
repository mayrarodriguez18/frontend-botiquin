"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Categoria } from "@/services/categorias.service";

interface MedicamentoFormProps {
  nombre: string;
  componente: string;
  concentracion: string;
  categorias: Categoria[];
  idCategoria: string;
  onNombreChange: (value: string) => void;
  onComponenteChange: (value: string) => void;
  onConcentracionChange: (value: string) => void;
  onCategoriaChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function MedicamentoForm({
  nombre,
  componente,
  concentracion,
  categorias,
  idCategoria,
  onNombreChange,
  onComponenteChange,
  onConcentracionChange,
  onCategoriaChange,
  onSubmit,
}: MedicamentoFormProps) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
      <h2 className="text-lg font-bold mb-4 text-emerald-800">Registrar Nuevo</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          type="text"
          value={nombre}
          onChange={(e) => onNombreChange(e.target.value)}
          placeholder="Nombre Medicamento"
          required
        />
        <Input
          type="text"
          value={componente}
          onChange={(e) => onComponenteChange(e.target.value)}
          placeholder="Componente Activo"
          required
        />
        <Input
          type="text"
          value={concentracion}
          onChange={(e) => onConcentracionChange(e.target.value)}
          placeholder="Concentración"
          required
        />
        <Select value={idCategoria} onValueChange={onCategoriaChange}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent>
            {categorias.map((cat) => (
              <SelectItem key={cat.id_categoria} value={String(cat.id_categoria)}>
                {cat.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" className="w-full bg-emerald-600 text-white">Guardar</Button>
      </form>
    </div>
  );
}
