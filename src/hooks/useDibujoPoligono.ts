import { useState, useRef, useCallback } from 'react';
import L from 'leaflet';
import toast from 'react-hot-toast';
import {
  construirPoligonoYHectareas,
  parsearPoligono,
  GeoJSONPolygon,
} from '../utils/geo.utils';

export const useDibujoPoligono = (mapInstanceRef: React.RefObject<L.Map | null>) => {
  const [modoDibujo, setModoDibujo] = useState(false);
  const [puntos, setPuntos] = useState<number[][]>([]);
  const [redibujandoLote, setRedibujandoLote] = useState<any | null>(null);

  const modoDibujoRef = useRef(false);
  const puntosRef = useRef<number[][]>([]);
  const markersRef = useRef<L.Marker[]>([]);
  const lineasRef = useRef<L.Layer | null>(null);
  const poligonoReferenciaRef = useRef<L.Polygon | null>(null);

  const limpiarCapasTemporales = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => {
      try { map.removeLayer(m); } catch {}
    });
    markersRef.current = [];

    if (lineasRef.current) {
      try { map.removeLayer(lineasRef.current); } catch {}
      lineasRef.current = null;
    }

    if (poligonoReferenciaRef.current) {
      try { map.removeLayer(poligonoReferenciaRef.current); } catch {}
      poligonoReferenciaRef.current = null;
    }
  }, [mapInstanceRef]);

  const agregarPunto = useCallback(
    (latlng: L.LatLng) => {
      if (!modoDibujoRef.current || !mapInstanceRef.current) return;

      const map = mapInstanceRef.current;
      const nuevoPunto = [latlng.lng, latlng.lat];
      puntosRef.current = [...puntosRef.current, nuevoPunto];
      setPuntos(puntosRef.current);

      const marker = L.marker([latlng.lat, latlng.lng], {
        icon: L.divIcon({
          html: '<div style="background:#0f7a50; width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4);"></div>',
          iconSize: new L.Point(12, 12),
          iconAnchor: new L.Point(6, 6),
        }),
      }).addTo(map);
      markersRef.current.push(marker);

      if (lineasRef.current) {
        try { map.removeLayer(lineasRef.current); } catch {}
        lineasRef.current = null;
      }

      if (puntosRef.current.length >= 2) {
        const lineCoords = puntosRef.current.map((p) => [p[1], p[0]] as [number, number]);
        lineasRef.current =
          puntosRef.current.length >= 3
            ? L.polygon(lineCoords, {
                color: '#0f7a50',
                weight: 2,
                fillColor: '#0f7a50',
                fillOpacity: 0.1,
              }).addTo(map)
            : L.polyline(lineCoords, { color: '#0f7a50', weight: 2 }).addTo(map);
      }
    },
    [mapInstanceRef]
  );

  const iniciarDibujo = useCallback(() => {
    limpiarCapasTemporales();
    puntosRef.current = [];
    setPuntos([]);
    setRedibujandoLote(null);
    modoDibujoRef.current = true;
    setModoDibujo(true);
  }, [limpiarCapasTemporales]);

  const iniciarRedibujo = useCallback(
    (lote: any) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      limpiarCapasTemporales();
      puntosRef.current = [];
      setPuntos([]);

      const geojson = parsearPoligono(lote.poligono_geojson);
      if (geojson) {
        const coords = geojson.coordinates[0].map((p) => [p[1], p[0]] as [number, number]);
        poligonoReferenciaRef.current = L.polygon(coords, {
          color: '#6b7280',
          weight: 2,
          dashArray: '8,8',
          fillColor: '#9ca3af',
          fillOpacity: 0.15,
          interactive: false,
        }).addTo(map);
        map.fitBounds(poligonoReferenciaRef.current.getBounds(), { padding: [50, 50] });
      }

      setRedibujandoLote(lote);
      modoDibujoRef.current = true;
      setModoDibujo(true);
      toast('🔄 Modo redibujo activado. Marcá los nuevos vértices.', { icon: '✏️' });
    },
    [mapInstanceRef, limpiarCapasTemporales]
  );

  const cancelarDibujo = useCallback(() => {
    limpiarCapasTemporales();
    puntosRef.current = [];
    setPuntos([]);
    modoDibujoRef.current = false;
    setModoDibujo(false);
    setRedibujandoLote(null);
  }, [limpiarCapasTemporales]);

  const obtenerGeometriaCalculada = useCallback((): {
    geojson: GeoJSONPolygon;
    hectareas: number;
  } | null => {
    if (puntosRef.current.length < 3) {
      toast.error(`Marcá al menos 3 puntos (actual: ${puntosRef.current.length})`);
      return null;
    }
    return construirPoligonoYHectareas(puntosRef.current);
  }, []);

  return {
    modoDibujo,
    puntos,
    redibujandoLote,
    agregarPunto,
    iniciarDibujo,
    iniciarRedibujo,
    cancelarDibujo,
    obtenerGeometriaCalculada,
  };
};
