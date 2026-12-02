"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { authService } from "@/services/auth.service";
import { centrosService, type CentroSalud } from "@/services/centros.service";
import { fetchLogoUrl } from "@/lib/utils";

export default function RegisterPage() {
  const [rol, setRol] = useState("2");
  const [centro, setCentro] = useState("");
  const [centros, setCentros] = useState<CentroSalud[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [logoSrc, setLogoSrc] = useState("");

  useEffect(() => {
    fetchLogoUrl().then(setLogoSrc);
    centrosService
      .findAllPublicos()
      .then((data) => setCentros(Array.isArray(data) ? data : []))
      .catch(() => setCentros([]));
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") || "");

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (rol !== "1" && !centro) {
      setError("Selecciona el centro de salud al que pertenece.");
      return;
    }

    setLoading(true);
    try {
      await authService.register({
        nombreCompleto: formData.get("nombre_completo"),
        username: formData.get("username"),
        password,
        estado: true,
        id_rol: Number(rol),
        id_centro: centro ? Number(centro) : null,
      });
      setSuccess("Usuario registrado correctamente. Ahora puedes iniciar sesión.");
    } catch (err: any) {
      setError(err.message || "No se pudo registrar el usuario.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          {logoSrc && (
            <img
              src={logoSrc}
              alt="Logo"
              className="h-20 mx-auto mb-4 object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <h1 className="text-3xl font-semibold text-slate-900">Registrarse</h1>
          <p className="mt-2 text-sm text-slate-500">Crea un usuario para acceder al botiquín.</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label>Nombre completo</Label>
            <Input name="nombre_completo" required minLength={3} placeholder="Nombre y apellido" />
          </div>

          <div className="space-y-2">
            <Label>Usuario</Label>
            <Input name="username" required minLength={3} placeholder="Nombre de usuario" />
          </div>

          <div className="space-y-2">
            <Label>Contraseña</Label>
            <Input name="password" type="password" required minLength={8} placeholder="Mínimo 8 caracteres" />
          </div>

          <div className="space-y-2">
            <Label>Perfil</Label>
            <Select value={rol} onValueChange={setRol}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Admin médico</SelectItem>
                <SelectItem value="3">Admin de centro</SelectItem>
                <SelectItem value="1">Administrador general</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Centro de salud {rol === "1" ? "(opcional)" : "(obligatorio)"}</Label>
            <Select value={centro} onValueChange={setCentro}>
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

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {success ? <p className="text-sm text-emerald-600">{success}</p> : null}

          <Button type="submit" className="w-full bg-emerald-600 text-white hover:bg-emerald-700" disabled={loading}>
            {loading ? "Registrando..." : "Registrar"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/login" className="text-sm font-medium text-sky-700 hover:underline">
            Ir a iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
