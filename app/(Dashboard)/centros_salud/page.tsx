"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/Modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CentroForm from "@/components/centros_salud/CentroForm";
import CentroTable from "@/components/centros_salud/CentroTable";
import { centrosService, type CentroSalud } from "@/services/centros.service";

export default function CentrosSaludPage() {
  const [centros, setCentros] = useState<CentroSalud[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [esCentral, setEsCentral] = useState(false);
  const [esRegional, setEsRegional] = useState(false);

  const fetchCentros = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await centrosService.findAll();
      setCentros(Array.isArray(data) ? data : []);
    } catch (error: any) {
      setError(error?.message || "Error al cargar centros");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCentros(); }, []);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await centrosService.create({ nombre, direccion });
      setNombre(""); setDireccion(""); setEsCentral(false); setEsRegional(false);
      setIsModalOpen(false);
      fetchCentros();
    } catch (error: any) {
      setError(error?.message || "Error de conexión con el servidor.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 p-8 pt-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Red de Centros de Salud</h2>
          <p className="text-slate-500">Gestión y mapeo logístico de unidades sanitarias.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="bg-emerald-700 hover:bg-emerald-800">
          + Nuevo Centro
        </Button>
      </div>

      {error && !isModalOpen && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}

      <Card className="shadow-sm border-slate-200">
        <CardHeader className="bg-slate-50/50 border-b">
          <CardTitle className="text-lg text-slate-700">Listado de Unidades</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {loading ? (
            <p className="text-sm text-slate-500 animate-pulse">Cargando centros...</p>
          ) : (
            <CentroTable centros={centros} />
          )}
        </CardContent>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setError(""); }} title="Registrar Centro de Salud">
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 mb-3 text-sm text-rose-700">{error}</div>}
        <CentroForm
          nombre={nombre}
          direccion={direccion}
          esCentral={esCentral}
          esRegional={esRegional}
          onNombreChange={setNombre}
          onDireccionChange={setDireccion}
          onEsCentralChange={setEsCentral}
          onEsRegionalChange={setEsRegional}
          onSubmit={handleGuardar}
        />
      </Modal>
    </main>
  );
}