export interface LoteSimple {
  id: number;
  nombre: string;
}

export interface Labor {
  id: number;
  lote_id: number;
  lote_nombre?: string;
  categoria: string;
  tipo: string;
  fecha: string;
  producto?: string;
  dosis?: number;
  plaga?: string;
  semilla?: string;
  observaciones?: string;
  clima?: {
    lluvia_ultimos_3_dias?: number;
    temp_max_ultimos_3_dias?: number;
    lluvia_prox_48h?: number;
    lluvia_prox_72h?: number;
    temp_max_prox_3d?: number;
  };
  metadata?: {
    operador?: string;
    maquinaria?: string;
    tipo_maquina?: string;
    clasificacion?: string;
    marca_modelo?: string;
    grupo_latencia?: string;
    hectareas?: number;
    horas?: number;
    unidad?: string;
    costo?: number;
    cantidad_total?: number;
    calidad?: {
      excelente?: number;
      media?: number;
    };
    receta_url?: string;
    fotos?: string[];
  };
  created_at?: string;
  updated_at?: string;
}

export const COLUMNAS_LABORES: Record<string, string> = {
  fecha: 'Fecha',
  categoria: 'Categoría',
  tipo: 'Tipo',
  maquina: 'Máquina',
  cantidad: 'Cantidad',
  calidad: 'Calidad',
  operador: 'Operador',
  hectareas: 'Hectáreas',
  clima: 'Clima',
  archivos: 'Archivos',
  acciones: 'Acciones',
};

export const COLUMNAS_LABORES_DEFAULT = ['fecha', 'categoria', 'tipo', 'cantidad', 'acciones'];

export const colorCategoria = (categoria: string): string => {
  switch (categoria) {
    case 'Siembra':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'Riego':
      return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400';
    case 'Fumigación':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'Corte':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'Rastrillado':
      return 'bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-400';
    case 'Enfardado':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
    case 'Labranza':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  }
};

export const esPdf = (url: string): boolean => url.toLowerCase().includes('.pdf');

export const fmtDecimal = (valor: number | undefined | null): string => {
  if (valor === undefined || valor === null) return '—';
  return Number(valor).toFixed(1);
};
