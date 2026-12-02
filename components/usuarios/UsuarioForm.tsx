"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface UsuarioFormProps {
  rol: string;
  estado: string;
  onRolChange: (value: string) => void;
  onEstadoChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  initialData?: any;
  isEditing?: boolean;
}

export default function UsuarioForm({ rol, estado, onRolChange, onEstadoChange, onSubmit, initialData, isEditing }: UsuarioFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Nombre Completo</Label>
        <Input name="nombre_completo" required defaultValue={initialData?.nombre_completo || ''} />
      </div>
      <div className="space-y-2">
        <Label>Username</Label>
        <Input name="username" required defaultValue={initialData?.username || ''} />
      </div>
      <div className="space-y-2">
        <Label>Rol</Label>
        <Select value={rol} onValueChange={onRolChange}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Administrador general</SelectItem>
            <SelectItem value="2">Admin médico</SelectItem>
            <SelectItem value="3">Admin de centro</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Contraseña</Label>
        <Input name="password" type="password" placeholder={isEditing ? "Dejar vacío para no cambiar" : "Mínimo 6 caracteres"} />
      </div>
      <div className="space-y-2">
        <Label>Estado</Label>
        <Select value={estado} onValueChange={onEstadoChange}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Activo</SelectItem>
            <SelectItem value="false">Inactivo</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full bg-emerald-600">
        {isEditing ? "Actualizar Usuario" : "Guardar en Base de Datos"}
      </Button>
    </form>
  );
}
