// src/hooks/useHistorialLote.ts
// Responsabilidad única: saber en qué anda la historia de imágenes de un lote y pedir que se prepare.
// Mientras se está preparando, pregunta cada 10 segundos (solo si `activo`, o sea con el aviso abierto).
// Cuando pasa a "listo", llama a alListo para que quien lo usa cargue la ambientación.
import { useState, useCallback, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { obtenerHistorial, prepararHistorial } from '../services/ambientacion.service';
import { HistorialLote } from '../types/Ambientacion';

const CADA_MS = 10000;
const enMarcha = (h: HistorialLote | null) => !!h && (h.estado === 'pendiente' || h.estado === 'en_curso');

export const useHistorialLote = (loteId: number | null, activo: boolean, alListo: () => void) => {
  const [historial, setHistorial] = useState<HistorialLote | null>(null);
  const [pidiendo, setPidiendo] = useState(false);
  const alListoRef = useRef(alListo);
  alListoRef.current = alListo;
  const anteriorRef = useRef<HistorialLote | null>(null);

  const cargar = useCallback(async () => {
    if (!loteId) return null;
    try {
      const h = await obtenerHistorial(loteId);
      const terminoRecien = enMarcha(anteriorRef.current) && h.estado === 'listo';
      anteriorRef.current = h;
      setHistorial(h);
      if (terminoRecien) alListoRef.current();
      return h;
    } catch {
      return null;
    }
  }, [loteId]);

  const preparar = useCallback(async () => {
    if (!loteId) return;
    setPidiendo(true);
    try {
      const h = await prepararHistorial(loteId);
      anteriorRef.current = h;
      setHistorial(h);
      toast.success('Preparando la historia del lote. Podés seguir usando la app.');
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'No se pudo pedir la historia del lote');
    } finally {
      setPidiendo(false);
    }
  }, [loteId]);

  // Al abrir el aviso, leer el estado
  useEffect(() => {
    if (activo) cargar();
  }, [activo, cargar]);

  // Mientras se prepara, volver a preguntar
  useEffect(() => {
    if (!activo || !enMarcha(historial)) return;
    const id = setInterval(cargar, CADA_MS);
    return () => clearInterval(id);
  }, [activo, historial, cargar]);

  // Otro lote: el estado anterior ya no corresponde
  useEffect(() => {
    anteriorRef.current = null;
    setHistorial(null);
  }, [loteId]);

  return { historial, pidiendo, preparar, recargar: cargar };
};
