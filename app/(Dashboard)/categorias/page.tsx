"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { categoriasService, type Categoria } from "@/services/categorias.service";

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nombre, setNombre] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCategorias = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await categoriasService.findAll();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Error al cargar categorías");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategorias();
  }, [fetchCategorias]);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setSaving(true);
    setError("");

    try {
      await categoriasService.create({ nombre });
      setNombre("");
      fetchCategorias();
    } catch (error: any) {
      setError(error?.message || "Error al guardar la categoría");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 p-8 pt-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">Categorías de Fármacos</h2>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-1 shadow-sm border-slate-200">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg text-slate-700">Nueva Categoría</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleGuardar} className="flex gap-2">
              <Input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Antibióticos"
                required
              />
              <Button type="submit" className="bg-emerald-700 hover:bg-emerald-800" disabled={saving}>
                {saving ? "..." : "+"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg text-slate-700">Categorías Registradas</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-2">
            {loading ? (
              <p className="text-sm text-slate-500 animate-pulse">Cargando...</p>
            ) : categorias.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No hay categorías registradas.</p>
            ) : (
              categorias.map((cat) => (
                <div key={cat.id_categoria} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="text-sm font-medium text-slate-700">{cat.nombre}</span>
                  <span className="text-xs text-slate-400 font-mono">ID: {cat.id_categoria}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}