import { apiFetch } from "./api";

export interface ResumenReportes {
  totalLotes: number;
  vencidos: number;
  porVencer: number;
  validos: number;
  totalStock: number;
}

export interface LoteReporte {
  id_lote: number;
  codigo_lote: string;
  fecha_vencimiento: string;
  cantidad: number;
  medicamento?: { id_medicamento: number; nombre: string };
}

export interface StockGeneralItem {
  id_medicamento: number;
  nombre: string;
  total: number;
  lotes: {
    id_inventario: number;
    codigo_lote: string;
    fecha_vencimiento: string;
    stock: number;
    centro: string;
  }[];
}

export interface StockPorCentroItem {
  id_inventario: number;
  codigo_lote: string;
  medicamento: string;
  fecha_vencimiento: string;
  stock_actual: number;
  stock_minimo_alerta: number;
}

export const reportesService = {
  getResumen: () => apiFetch<ResumenReportes>("/reportes/resumen"),

  getProximosAVencer: (dias: number = 30) =>
    apiFetch<LoteReporte[]>(`/reportes/proximos-a-vencer?dias=${dias}`),

  getVencidos: () => apiFetch<LoteReporte[]>("/reportes/vencidos"),

  getStockGeneral: () => apiFetch<StockGeneralItem[]>("/reportes/stock-general"),

  getStockPorCentro: (id: number) =>
    apiFetch<StockPorCentroItem[]>(`/reportes/stock-por-centro/${id}`),
};
