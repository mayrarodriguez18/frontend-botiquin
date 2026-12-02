import { apiFetch } from "./api";

export interface Lote {
  id_lote: number;
  codigo_lote: string;
  fecha_vencimiento: string;
  cantidad: number;
  id_medicamento: number;
  medicamento?: { id_medicamento: number; nombre: string };
}

export interface InventarioItem {
  id_inventario: number;
  id_centro: number;
  id_lote: number;
  stock_actual: number;
  stock_minimo_alerta: number;
  estado: string;
  lote?: Lote;
  centro?: { id_centro: number; nombre: string };
}

export const lotesService = {
  findAll: () => apiFetch<Lote[]>("/lotes"),

  findOne: (id: number) => apiFetch<Lote>(`/lotes/${id}`),

  registrarIngreso: (data: {
    codigo_lote: string;
    fecha_vencimiento: string;
    cantidad: number;
    id_medicamento: number;
    id_centro: number;
  }) =>
    apiFetch("/lotes/ingreso", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  actualizar: (id: number, data: Partial<Lote>) =>
    apiFetch(`/lotes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  eliminar: (id: number) => apiFetch(`/lotes/${id}`, { method: "DELETE" }),

  distribuir: (data: {
    id_centro_destino: number;
    items: { id_inventario: number; cantidad: number }[];
  }) =>
    apiFetch("/lotes/distribuir", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
