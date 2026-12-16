import { useState, useEffect } from 'react';

interface Props {
  loteId?: number; // opcional, ya no se usa pero lo dejamos por compatibilidad
  ndviActual?: number | null;
}

export function SemaforoBadge({ ndviActual }: Props) {
  const [semaforo, setSemaforo] = useState<any>(null);

  useEffect(() => {
    const ndvi = typeof ndviActual === 'string' ? parseFloat(ndviActual) : ndviActual;

    if (ndvi !== null && ndvi !== undefined && !isNaN(ndvi)) {
      if (ndvi < 0.25) {
        setSemaforo({ color: 'rojo', mensaje: 'Rastrojo / post-corte.' });
      } else if (ndvi >= 0.25 && ndvi < 0.45) {
        setSemaforo({ color: 'amarillo', mensaje: 'Rebrote. Acumulando biomasa.' });
      } else if (ndvi >= 0.45 && ndvi < 0.65) {
        setSemaforo({ color: 'amarillo', mensaje: 'Crecimiento activo.' });
      } else if (ndvi >= 0.65) {
        setSemaforo({ color: 'verde', mensaje: '¡Ventana de corte! Biomasa óptima.' });
      }
    } else {
      setSemaforo({ color: 'rojo', mensaje: 'Sin datos suficientes.' });
    }
  }, [ndviActual]);

  if (!semaforo) return null;

  const colores: Record<string, string> = {
    verde: 'bg-green-500',
    amarillo: 'bg-yellow-400',
    rojo: 'bg-red-500',
  };

  const colorActual = colores[semaforo.color] || 'bg-red-500';

  return (
    <div className="flex items-center gap-2 mt-2 bg-gray-50 dark:bg-gray-800 p-2 rounded-md">
      <div className={`h-3 w-3 rounded-full ${colorActual} shadow-sm flex-shrink-0`} />
      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
        {semaforo.mensaje}
      </span>
    </div>
  );
}