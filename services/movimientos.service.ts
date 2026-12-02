import { apiFetch } from "./api";

export interface Movimiento {
  id_movimiento: number;
  tipo_movimiento: "ENTRADA" | "SALIDA";
  cantidad: number;
  fecha_movimiento: string;
  descripcion?: string | null;
  id_centro?: number | null;
  id_centro_origen?: number | null;
  id_centro_destino?: number | null;
  medicamento?: { id_medicamento: number; nombre: string } | null;
  lote?: { id_lote: number; codigo_lote: string } | null;
  centro?: { id_centro: number; nombre: string } | null;
  centroOrigen?: { id_centro: number; nombre: string } | null;
  centroDestino?: { id_centro: number; nombre: string } | null;
  usuario?: { id_user: number; nombre_completo: string } | null;
}

export const movimientosService = {
  findAll: (params?: { tipo?: "ENTRADA" | "SALIDA"; centroId?: number }) => {
    const query = new URLSearchParams();
    if (params?.tipo) query.set("tipo", params.tipo);
    if (params?.centroId) query.set("centroId", String(params.centroId));
    const qs = query.toString();
    return apiFetch<Movimiento[]>(`/movimientos${qs ? `?${qs}` : ""}`);
  },
};