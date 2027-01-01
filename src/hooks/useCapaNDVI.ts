// src/hooks/useCapaNDVI.ts
// Responsabilidad única: mostrar u ocultar la capa de calor NDVI de los lotes del campo,
// con los datos de cada imagen (fecha, satélite, corte posterior).
// Libera las imágenes (blob URLs) al ocultar, al cambiar de campo y al desmontar.
import { useState, useRef, useCallback, useEffect, type MutableRefObject } from 'react';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { obtenerImagenNDVILote } from '../services/ndviImagen.service';
import { MetadataImagenLote } from '../types/NdviImagen';
import { limitesDeLote } from '../utils/lotesMapa.utils';

export const useCapaNDVI = (mapInstanceRef: MutableRefObject<L.Map | null>, lotes: any[]) => {
  const capaRef = useRef<L.LayerGroup | null>(null);
  const blobUrlsRef = useRef<string[]>([]);
  const [visible, setVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [metadata, setMetadata] = useState<MetadataImagenLote[]>([]);

  // Para saber si el usuario cambió de campo mientras se cargaba
  const idsLotes = lotes.map((l) => l.id).join(',');
  const idsLotesRef = useRef(idsLotes);
  idsLotesRef.current = idsLotes;

  const liberarImagenes = useCallback(() => {
    blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    blobUrlsRef.current = [];
  }, []);

  const ocultar = useCallback(() => {
    capaRef.current?.remove();
    capaRef.current = null;
    liberarImagenes();
    setMetadata([]);
    setVisible(false);
  }, [liberarImagenes]);

  const mostrar = useCallback(async () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (lotes.length === 0) {
      toast.error('⚠️ No hay lotes para mostrar');
      return;
    }

    setCargando(true);
    const idsPedidos = idsLotesRef.current;
    try {
      const grupo = L.layerGroup();
      const metas: MetadataImagenLote[] = [];

      await Promise.all(
        lotes.map(async (lote) => {
          const limites = limitesDeLote(lote.poligono_geojson);
          if (!limites) return;
          try {
            const img = await obtenerImagenNDVILote(lote.id);
            const url = URL.createObjectURL(img.blob);
            blobUrlsRef.current.push(url);
            grupo.addLayer(L.imageOverlay(url, limites, { opacity: 0.72, interactive: false }));
            metas.push({
              loteId: lote.id,
              loteNombre: lote.nombre || `Lote ${lote.id}`,
              fecha: img.fecha,
              fuente: img.fuente,
              cortePosterior: img.cortePosterior,
            });
          } catch (err) {
            console.warn(`⚠️ No se pudo cargar imagen NDVI del lote ${lote.id}:`, err);
          }
        })
      );

      // El usuario cambió de campo o salió mientras cargaba
      if (idsPedidos !== idsLotesRef.current || mapInstanceRef.current !== map) {
        liberarImagenes();
        return;
      }

      if (metas.length === 0) {
        toast.error('⚠️ No hay imágenes satelitales disponibles para estos lotes');
        return;
      }

      grupo.addTo(map);
      capaRef.current = grupo;
      setMetadata(metas);
      setVisible(true);
      toast.success(`🌿 NDVI activado en ${metas.length} lote(s)`);
    } finally {
      setCargando(false);
    }
  }, [lotes, mapInstanceRef, liberarImagenes]);

  const alternar = useCallback(() => {
    if (capaRef.current) {
      ocultar();
      toast('🌿 Mapa de calor NDVI desactivado', { icon: 'ℹ️' });
      return;
    }
    mostrar();
  }, [mostrar, ocultar]);

  // Otro campo: la capa anterior ya no sirve. También limpia al desmontar.
  useEffect(() => ocultar, [idsLotes, ocultar]);

  return { visible, cargando, metadata, alternar };
};

