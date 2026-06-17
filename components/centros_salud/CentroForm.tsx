"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CentroFormProps {
  nombre: string;
  direccion: string;
  esCentral: boolean;
  esRegional: boolean;
  onNombreChange: (value: string) => void;
  onDireccionChange: (value: string) => void;
  onEsCentralChange: (value: boolean) => void;
  onEsRegionalChange: (value: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function CentroForm({
  nombre,
  direccion,
  esCentral,
  esRegional,
  onNombreChange,
  onDireccionChange,
  onEsCentralChange,
  onEsRegionalChange,
  onSubmit,
}: CentroFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        placeholder="Nombre del centro"
        value={nombre}
        onChange={(e) => onNombreChange(e.target.value)}
        required
      />
      <textarea
        required
        value={direccion}
        onChange={(e) => onDireccionChange(e.target.value)}
        className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        placeholder="Dirección exacta"
      />
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={esCentral} onChange={(e) => onEsCentralChange(e.target.checked)} />
          Es Hospital Almacén Central
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={esRegional} onChange={(e) => onEsRegionalChange(e.target.checked)} />
          Es Hospital Regional
        </label>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" className="bg-emerald-700">Guardar Centro</Button>
      </div>
    </form>
  );
}
