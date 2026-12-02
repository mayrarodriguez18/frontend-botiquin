import { apiFetch } from "./api";

export interface DistribucionItem {
  id_item_distribucion: number;
  nombre_medicamento: string | null;
  codigo_lote: string | null;
  cantidad_enviada: number;
  estado: string;
  motivo_rechazo: string | null;
  observacion: string | null;
}

export interface Distribucion {
  id_distribucion: number;
  id_centro_origen: number | null;
  id_centro_destino: number;
  centroOrigen?: { id_centro: number; nombre: string } | null;
  centroDestino?: { id_centro: number; nombre: string };
  estado: string;
  fecha_envio: string;
  fecha_respuesta: string | null;
  observacion: string | null;
  items: DistribucionItem[];
}

export const distribucionesService = {
  findAll: () => apiFetch<Distribucion[]>("/distribuciones"),

  findOne: (id: number) => apiFetch<Distribucion>(`/distribuciones/${id}`),

  responder: (
    id: number,
    data: {
      items: {
        id_item_distribucion: number;
        estado: "ACEPTADO" | "RECHAZADO";
        motivo_rechazo?: "MEDICAMENTO" | "CANTIDAD" | "OTRO";
        observacion?: string;
      }[];
      observacion?: string;
    },
  ) =>
    apiFetch(`/distribuciones/${id}/responder`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
