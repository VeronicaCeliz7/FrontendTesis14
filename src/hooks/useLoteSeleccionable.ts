// src/hooks/useLoteSeleccionable.ts
// Responsabilidad única: la lista de lotes de la empresa y cuál está elegido.
import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { listarLotes } from '../services/lotes.service';
import { LoteSimple } from '../types/Venta';
import { useMountedRef } from './useMountedRef';

export const useLoteSeleccionable = () => {
  const [lotes, setLotes] = useState<LoteSimple[]>([]);
  const [loteSeleccionadoId, setLoteSeleccionadoId] = useState<number | null>(null);
  const mountedRef = useMountedRef();

  const cargarLotes = useCallback(async () => {
    try {
      const data = await listarLotes();
      if (!mountedRef.current) return;
      setLotes(data);
      if (data.length > 0) {
        setLoteSeleccionadoId((prev) => prev ?? data[0].id);
      }
    } catch {
      toast.error('Error al cargar lotes');
    }
  }, [mountedRef]);

  useEffect(() => {
    cargarLotes();
  }, [cargarLotes]);

  const loteActual = lotes.find((l) => l.id === loteSeleccionadoId) || null;

  return { lotes, loteSeleccionadoId, setLoteSeleccionadoId, loteActual };
};
