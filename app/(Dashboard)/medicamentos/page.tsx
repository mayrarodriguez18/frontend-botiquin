"use client";

import { useState, useEffect } from "react";
import MedicamentoForm from "@/components/medicamentos/MedicamentoForm";
import MedicamentoList from "@/components/medicamentos/MedicamentoList";
import { medicamentosService, type Medicamento } from "@/services/medicamentos.service";
import { categoriasService, type Categoria } from "@/services/categorias.service";

export default function MedicamentosWebPage() {
  const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nombre, setNombre] = useState("");
  const [componente, setComponente] = useState("");
  const [concentracion, setConcentracion] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const obtenerMedicamentos = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await medicamentosService.findAll();
      setMedicamentos(Array.isArray(data) ? data : []);
    } catch (error: any) {
      setError(error?.message || "Error al cargar medicamentos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerMedicamentos();
    categoriasService.findAll().then(setCategorias).catch(console.error);
  }, []);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (!idCategoria) {
        setError("Selecciona una categoría.");
        return;
      }
      await medicamentosService.create({
        nombre,
        componente_activo: componente,
        concentracion,
        id_categoria: Number(idCategoria),
      });
      setNombre("");
      setComponente("");
      setConcentracion("");
      setIdCategoria("");
      obtenerMedicamentos();
    } catch (error: any) {
      setError(error?.message || "Error al guardar el medicamento.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-800">Gestión de Medicamentos</h1>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 mb-6">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <MedicamentoForm
              nombre={nombre}
              componente={componente}
              concentracion={concentracion}
              categorias={categorias}
              idCategoria={idCategoria}
              onNombreChange={setNombre}
              onComponenteChange={setComponente}
              onConcentracionChange={setConcentracion}
              onCategoriaChange={setIdCategoria}
              onSubmit={handleGuardar}
            />
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">
              Medicamentos registrados ({medicamentos.length})
            </h3>
            {loading ? (
              <p className="text-sm text-slate-500 animate-pulse">Cargando medicamentos...</p>
            ) : (
              <MedicamentoList medicamentos={medicamentos} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}