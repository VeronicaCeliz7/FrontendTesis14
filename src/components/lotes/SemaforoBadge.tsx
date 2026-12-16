import { useState, useEffect } from 'react';
import api from '../../lib/axios';

interface Props {
  loteId: number;
  ndviActual?: number | null;
}

export function SemaforoBadge({ loteId, ndviActual }: Props) {
  const [semaforo, setSemaforo] = useState<any>(null);

  useEffect(() => {
    // 🆕 Si hay NDVI, calculamos ACÁ y no llamamos al backend
    if (ndviActual !== null && ndviActual !== undefined) {
      if (ndviActual < 0.25) {
        setSemaforo({ color: 'rojo', mensaje: 'Rastrojo / post-corte.' });
      } else if (ndviActual >= 0.25 && ndviActual < 0.45) {
        setSemaforo({ color: 'amarillo', mensaje: 'Rebrote. Acumulando biomasa.' });
      } else if (ndviActual >= 0.45 && ndviActual < 0.65) {
        setSemaforo({ color: 'amarillo', mensaje: 'Crecimiento activo.' });
      } else if (ndviActual >= 0.65) {
        setSemaforo({ color: 'verde', mensaje: '¡Ventana de corte! Biomasa óptima.' });
      }
      return; // 🛑 FRENO: Si calculamos acá, NO llamamos al backend.
    }

    // SOLO si no hay NDVI, pedimos al backend
    api.get(`/lotes/semaforo/${loteId}`) 
      .then(res => {
        setSemaforo(res.data.data);
      })
      .catch(err => {
        console.error('Error cargando semáforo:', err);
      });
  }, [loteId, ndviActual]); // Si cambia el NDVI, se vuelve a calcular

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