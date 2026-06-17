"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { API_BASE } from "@/services/api";
import { useAuth } from "@/context/AuthContext";

export default function ConfiguracionPage() {
  const { token } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Selecciona un archivo primero.");
      return;
    }

    setUploading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await fetch(`${API_BASE}/uploads/logo`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Logo subido correctamente.");
      } else {
        setMessage(data?.message || "Error al subir el logo.");
      }
    } catch {
      setMessage("Error de conexión con el servidor.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Configuración</h2>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Logo del Sistema</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {preview && (
            <div className="rounded-lg border p-4 bg-slate-50 flex items-center justify-center">
              <img src={preview} alt="Vista previa" className="h-24 object-contain" />
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
          />

          <Button onClick={handleUpload} disabled={!selectedFile || uploading} className="bg-sky-600">
            {uploading ? "Subiendo..." : "Subir Logo"}
          </Button>

          {message && (
            <p className={`text-sm ${message.includes("correctamente") ? "text-emerald-600" : "text-red-600"}`}>
              {message}
            </p>
          )}

          <p className="text-xs text-slate-400">
            Formatos: PNG, JPG, GIF, WEBP. Tamaño máximo: 5MB.
            El logo se mostrará en la página de inicio y en el login.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
