import { useState } from 'react';
import api from '../../lib/axios';
import { toast } from 'react-hot-toast';

interface Props {
  loteId: number;
  ndviActual?: number | null;
}

export function NdviRadarBadge({ loteId, ndviActual }: Props) {
  const [loading, setLoading] = useState(false);

  const handleCalcularRadar = async () => {
    // 🆕 Si ya tenemos el NDVI (de la tarjeta), mostramos ese y no llamamos al backend
    if (ndviActual !== null && ndviActual !== undefined) {
      toast.success(`🛰️ NDVI Radar (GEE): ${Number(ndviActual).toFixed(2)}`, {
        duration: 5000,
        icon: '🌿',
      });
      return;
    }

    // Si no hay NDVI, ahí sí intentamos con el backend (puede fallar por permisos)
    setLoading(true);
    try {
      const res = await api.get(`/ndvi/fallback/${loteId}`);
      if (res.data.success) {
        toast.success(`🛰️ NDVI Radar (GEE): ${res.data.ndvi.toFixed(2)}`, {
          duration: 5000,
          icon: '🌿',
        });
      }
    } catch (error: any) {
      console.error('Error radar:', error);
      toast.error(error.response?.data?.error || 'Error al calcular NDVI con radar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleCalcularRadar();
      }}
      disabled={loading}
      className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded border border-slate-300 mt-1 flex items-center gap-1 transition-colors"
      title="Calcular NDVI con Radar (para días nublados)"
    >
      {loading ? '⏳ Calculando...' : '🛰️ NDVI Radar'}
    </button>
  );
}