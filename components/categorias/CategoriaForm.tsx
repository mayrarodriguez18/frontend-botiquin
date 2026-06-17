"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategoriaFormProps {
  nombre: string;
  onNombreChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function CategoriaForm({ nombre, onNombreChange, onSubmit }: CategoriaFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        value={nombre}
        onChange={(e) => onNombreChange(e.target.value)}
        placeholder="Ej. Antibióticos"
        required
      />
      <Button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800">
        +
      </Button>
    </form>
  );
}
