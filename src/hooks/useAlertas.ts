import { useState, useEffect, useCallback } from 'react';
import { obtenerDecisionesRecientes } from '../services/decisiones.service';
import { AlertaItem, PrioridadAlerta } from '../types/Alerta';
import { formatearNDVI } from '../utils/geo.utils';

export const useAlertas = () => {
  const [alertas, setAlertas] = useState<AlertaItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarAlertas = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      const decisiones = await obtenerDecisionesRecientes();

      const alertasConvertidas: AlertaItem[] = decisiones.map((dec: any) => {
        let tipo = 'Alerta';
        let mensaje = '';
        let prioridad: PrioridadAlerta = 'Media';

        if (dec.semaforo === '🟢 Corte') {
          tipo = 'Corte';
          mensaje = `Lote #${dec.lote_id} tiene NDVI óptimo (${formatearNDVI(dec.ndvi_actual)}) para corte`;
          prioridad = 'Alta';
        } else if (dec.semaforo === '🟡 Esperar') {
          tipo = 'Espera';
          mensaje = `Lote #${dec.lote_id} en espera con NDVI ${formatearNDVI(dec.ndvi_actual)}`;
          prioridad = 'Media';
        } else if (dec.semaforo === '🔴 Riesgo') {
          tipo = 'Riesgo';
          mensaje = `Lote #${dec.lote_id} en riesgo con NDVI ${formatearNDVI(dec.ndvi_actual)}`;
          prioridad = 'Alta';
        } else {
          mensaje = `Lote #${dec.lote_id} - Estado: ${dec.semaforo || 'Sin clasificar'}`;
        }

        return {
          id: dec.id,
          tipo,
          mensaje,
          fecha: dec.fecha_analisis
            ? new Date(dec.fecha_analisis).toLocaleDateString()
            : 'Fecha no disponible',
          estado: 'Pendiente',
          lote: `Lote #${dec.lote_id}`,
          prioridad,
          semaforo: dec.semaforo || '🟡 Esperar',
          ndvi: dec.ndvi_actual,
        };
      });

      setAlertas(alertasConvertidas.slice(0, 10));
    } catch (err) {
      console.error('Error cargando alertas:', err);
      setError('Error al cargar las alertas');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarAlertas();
  }, [cargarAlertas]);

  const marcarComoAtendida = (id: number) => {
    setAlertas((prev) =>
      prev.map((a) => (a.id === id ? { ...a, estado: 'Atendida' } : a))
    );
  };

  const marcarTodasComoLeidas = () => {
    setAlertas((prev) => prev.map((a) => ({ ...a, estado: 'Atendida' })));
  };

  const cantidadPendientes = alertas.filter((a) => a.estado === 'Pendiente').length;

  return {
    alertas,
    cargando,
    error,
    cantidadPendientes,
    recargarAlertas: cargarAlertas,
    marcarComoAtendida,
    marcarTodasComoLeidas,
  };
};
