// src/hooks/useIndicadoresLotes.ts
// Responsabilidad única: para cada lote, el último NDVI válido y la última decisión de corte.
// Se recalcula solo cuando cambia la lista de lotes.
// Nota (paso 5, datos guardados): hoy son 2 pedidos por lote; conviene un endpoint que los traiga juntos.
import { useState, useEffect } from 'react';
import { listarMediciones } from '../services/mediciones.service';
import { obtenerUltimaDecision } from '../services/decisiones.service';
import { DecisionCorte } from '../types/DecisionCorte';

const FUENTES_VALIDAS = new Set(['copernicus', 'gee_radar', 'gee']);

export const useIndicadoresLotes = (lotes: any[]) => {
  const [ultimosNDVI, setUltimosNDVI] = useState<Map<number, number>>(new Map());
  const [decisiones, setDecisiones] = useState<Map<number, DecisionCorte>>(new Map());
  const [cargandoIndicadores, setCargandoIndicadores] = useState(false);

  useEffect(() => {
    // Si cambian los lotes antes de terminar, se descarta este resultado
    let vigente = true;

    if (lotes.length === 0) {
      setUltimosNDVI(new Map());
      setDecisiones(new Map());
      return;
    }

    const cargar = async () => {
      setCargandoIndicadores(true);
      try {
        const resultados = await Promise.all(
          lotes.map(async (lote: any) => {
            const [mediciones, decision] = await Promise.all([
              listarMediciones(lote.id).catch(() => []),
              obtenerUltimaDecision(lote.id).catch(() => null),
            ]);

            const validas = mediciones
              .filter((m: any) => FUENTES_VALIDAS.has(m.fuente) && m.ndvi != null)
              .sort(
                (a: any, b: any) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
              );

            return {
              loteId: lote.id,
              ndvi: validas.length > 0 ? validas[0].ndvi : null,
              decision,
            };
          })
        );

        if (!vigente) return;

        const nuevoMapNDVI = new Map<number, number>();
        const nuevoMapDecisiones = new Map<number, DecisionCorte>();

        resultados.forEach(({ loteId, ndvi, decision }) => {
          if (ndvi !== null) nuevoMapNDVI.set(loteId, ndvi);
          if (decision) nuevoMapDecisiones.set(loteId, decision);
        });

        setUltimosNDVI(nuevoMapNDVI);
        setDecisiones(nuevoMapDecisiones);
      } catch (error) {
        console.error('Error cargando indicadores de lotes:', error);
      } finally {
        if (vigente) setCargandoIndicadores(false);
      }
    };

    cargar();

    return () => {
      vigente = false;
    };
  }, [lotes]);

  return { ultimosNDVI, decisiones, cargandoIndicadores };
};
