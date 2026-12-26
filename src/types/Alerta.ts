export type PrioridadAlerta = 'Alta' | 'Media' | 'Baja';
export type EstadoAlerta = 'Pendiente' | 'Atendida';

export interface AlertaItem {
  id: number;
  tipo: string;
  mensaje: string;
  fecha: string;
  estado: EstadoAlerta;
  lote: string;
  prioridad: PrioridadAlerta;
  semaforo: string;
  ndvi?: number | null;
}

export const getEstadoColor = (estado: EstadoAlerta): string => {
  const colors: Record<EstadoAlerta, string> = {
    Pendiente: 'bg-yellow-500 hover:bg-yellow-600',
    Atendida: 'bg-green-500 hover:bg-green-600',
  };
  return colors[estado] || 'bg-gray-500';
};

export const getPrioridadColor = (prioridad: PrioridadAlerta): string => {
  const colors: Record<PrioridadAlerta, string> = {
    Alta: 'text-red-600 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800',
    Media: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800',
    Baja: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800',
  };
  return colors[prioridad] || 'text-gray-600 bg-gray-50';
};
