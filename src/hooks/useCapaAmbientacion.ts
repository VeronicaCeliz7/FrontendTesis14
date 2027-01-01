// src/hooks/useCapaAmbientacion.ts
// Responsabilidad única: mostrar u ocultar la capa de ambientación del lote elegido en el mapa,
// y volver a generarla. No sabe de roles: quien la usa decide si muestra el botón de regenerar.
// Si el lote no tiene ambientación, abre el aviso de la historia (useHistorialLote) en vez de un error,
// y cuando la historia queda lista la dibuja sola.
import { useState, useRef, useCallback, useEffect, type MutableRefObject } from 'react';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { obtenerAmbientacion, generarAmbientacion } from '../services/ambientacion.service';
import { Ambientacion } from '../types/Ambientacion';
import { imagenDeZonas } from '../utils/ambientacion.imagen';
import { useHistorialLote } from './useHistorialLote';

const mensajeDeError = (e: any, porDefecto: string) => e?.response?.data?.error || porDefecto;

export const useCapaAmbientacion = (
  mapInstanceRef: MutableRefObject<L.Map | null>,
  loteId: number | null
) => {
  const capaRef = useRef<L.ImageOverlay | null>(null);
  const [ambientacion, setAmbientacion] = useState<Ambientacion | null>(null);
  const [visible, setVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [sinAmbientacion, setSinAmbientacion] = useState(false); // aviso de la historia abierto

  const quitarCapa = useCallback(() => {
    capaRef.current?.remove();
    capaRef.current = null;
  }, []);

  const dibujar = useCallback((a: Ambientacion) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    quitarCapa();
    const [oeste, sur, este, norte] = a.bbox;
    const overlay = L.imageOverlay(imagenDeZonas(a), [[sur, oeste], [norte, este]], {
      opacity: 0.75,
      interactive: false,
    }).addTo(map);
    // Píxeles nítidos (sin difuminar): cada cuadradito es un píxel de 10 m del satélite
    const el = overlay.getElement();
    if (el) el.style.imageRendering = 'pixelated';
    capaRef.current = overlay;
  }, [mapInstanceRef, quitarCapa]);

  const ocultar = useCallback(() => {
    quitarCapa();
    setVisible(false);
  }, [quitarCapa]);

  const mostrar = useCallback(async () => {
    if (!loteId) {
      toast.error('Elegí un lote en el mapa para ver su ambientación');
      return;
    }
    setCargando(true);
    try {
      const a = await obtenerAmbientacion(loteId);
      if (!a) {
        setSinAmbientacion(true);
        return;
      }
      setSinAmbientacion(false);
      setAmbientacion(a);
      dibujar(a);
      setVisible(true);
    } catch (e: any) {
      toast.error(mensajeDeError(e, 'No se pudo cargar la ambientación'));
    } finally {
      setCargando(false);
    }
  }, [loteId, dibujar]);

  const regenerar = useCallback(async () => {
    if (!loteId) return;
    setCargando(true);
    try {
      const a = await generarAmbientacion(loteId);
      setSinAmbientacion(false);
      setAmbientacion(a);
      dibujar(a);
      setVisible(true);
      toast.success(`Ambientación actualizada con ${a.resumen.escenas_usadas} imágenes`);
    } catch (e: any) {
      toast.error(mensajeDeError(e, 'No se pudo generar la ambientación'));
    } finally {
      setCargando(false);
    }
  }, [loteId, dibujar]);

  // Historia de imágenes: cuando queda lista, se carga y se dibuja la ambientación
  const historia = useHistorialLote(loteId, sinAmbientacion, () => {
    mostrar();
  });

  const cerrarAviso = useCallback(() => setSinAmbientacion(false), []);

  // Si cambia el lote elegido, la capa anterior ya no corresponde
  useEffect(() => {
    quitarCapa();
    setVisible(false);
    setAmbientacion(null);
    setSinAmbientacion(false);
  }, [loteId, quitarCapa]);

  // Al desmontar el mapa
  useEffect(() => quitarCapa, [quitarCapa]);

  return {
    ambientacion,
    visible,
    cargando,
    mostrar,
    ocultar,
    regenerar,
    // Aviso cuando el lote no tiene ambientación
    sinAmbientacion,
    cerrarAviso,
    historial: historia.historial,
    pidiendoHistorial: historia.pidiendo,
    prepararHistorial: historia.preparar,
  };
};
