export interface LoteSimple {
  id: number;
  nombre: string;
}

export interface Venta {
  id: number;
  fecha: string;
  comprador: string;
  tipo_venta: 'por_unidad' | 'por_peso';
  calidad_vendida: 'Excelente' | 'Media';
  cantidad_rollos: number;
  cantidad_kg?: number;
  costo_total: number;
  pagado: boolean;
}

export interface Stock {
  total: { producido: number; vendido: number; stock: number };
  excelente: { producido: number; vendido: number; stock: number };
  media: { producido: number; vendido: number; stock: number };
  kilos_vendidos: number;
}

export const fmtFecha = (fecha: string): string =>
  new Date(fecha).toLocaleDateString('es-AR');
