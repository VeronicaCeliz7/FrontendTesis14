import { useEffect, useState, useRef, useMemo } from 'react';
import { listarMediciones, Medicion } from '../services/mediciones.service';

export interface PuntoNDVIProcesado extends Medicion {
  esCorteDetectado: boolean;
}

export interface EstadoCultivoNDVI {
  texto: string;
  color: string;
}

const obtenerEstadoCultivo = (ndvi: number): EstadoCultivoNDVI => {
  if (ndvi >= 0.8) return { texto: 'Máximo / saturado', color: 'text-yellow-600' };
  if (ndvi >= 0.65) return { texto: 'Ventana de corte', color: 'text-green-600' };
  if (ndvi >= 0.45) return { texto: 'Crecimiento', color: 'text-blue-600' };
  if (ndvi >= 0.25) return { texto: 'Rebrote', color: 'text-yellow-600' };
  return { texto: 'Rastrojo / post-corte', color: 'text-gray-600' };
};

export const useDatosGraficoNDVI = (loteId: number) => {
  const [mediciones, setMediciones] = useState<Medicion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const cargar = async () => {
      if (!loteId || loteId === 0) {
        if (mountedRef.current) {
          setCargando(false);
          setMediciones([]);
        }
        return;
      }
      try {
        setCargando(true);
        const data = await listarMediciones(loteId);
        if (mountedRef.current) {
          setMediciones(data);
          setError(null);
        }
      } catch {
        if (mountedRef.current) setError('No se pudieron cargar las mediciones');
      } finally {
        if (mountedRef.current) setCargando(false);
      }
    };
    cargar();
  }, [loteId]);

  const resumen = useMemo(() => {
    const validas = mediciones
      .filter((m) => m.fuente === 'copernicus' || m.fuente === 'gee' || m.fuente === 'gee_radar')
      .filter((m) => typeof m.ndvi === 'number' && !isNaN(m.ndvi))
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

    const puntos: PuntoNDVIProcesado[] = validas.map((m, index) => {
      const anterior = index > 0 ? validas[index - 1] : null;
      const esCaidaAbrupta = Boolean(anterior && anterior.ndvi - m.ndvi > 0.25);
      return {
        ...m,
        esCorteDetectado: Boolean(m.es_corte || esCaidaAbrupta),
      };
    });

    const ultimo = puntos[puntos.length - 1];
    const ndviActual = ultimo ? ultimo.ndvi : 0;
    const fechaUltima = ultimo?.fecha || '';
    const diasSinEscena = fechaUltima
      ? Math.floor((Date.now() - new Date(fechaUltima).getTime()) / 86400000)
      : 0;
    const cortesDetectados = puntos.filter((p) => p.esCorteDetectado).length;
    const promedio =
      puntos.length > 0 ? puntos.reduce((sum, p) => sum + p.ndvi, 0) / puntos.length : 0;

    return {
      puntos,
      ndviActual,
      fechaUltima,
      diasSinEscena,
      estado: obtenerEstadoCultivo(ndviActual),
      cortesDetectados,
      promedio,
    };
  }, [mediciones]);

  return {
    cargando,
    error,
    tieneDatosCrudos: mediciones.length > 0,
    ...resumen,
  };
};
