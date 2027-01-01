// src/hooks/useCentrarMapa.ts
// Responsabilidad única: centrar el mapa. Con un lote elegido, en ese lote;
// si no, en todos los lotes del campo; si no hay lotes, en el centro del campo.
import { useEffect, type MutableRefObject } from 'react';
import L from 'leaflet';
import { Campo } from '../services/campos.service';
import { verticesLatLng } from '../utils/lotesMapa.utils';

const MARGEN = new L.Point(40, 40);

export const useCentrarMapa = (
  mapInstanceRef: MutableRefObject<L.Map | null>,
  mapaListo: boolean,
  lotes: any[],
  loteSeleccionadoId: number | null,
  campoSeleccionado: Campo | null
) => {
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapaListo) return;

    if (loteSeleccionadoId) {
      const lote = lotes.find((l) => l.id === loteSeleccionadoId);
      const vertices = verticesLatLng(lote?.poligono_geojson);
      if (vertices) {
        map.fitBounds(L.latLngBounds(vertices), { padding: MARGEN, maxZoom: 16 });
        return;
      }
    }

    const todos: [number, number][] = [];
    lotes.forEach((lote) => {
      const vertices = verticesLatLng(lote.poligono_geojson);
      if (vertices) todos.push(...vertices);
    });

    if (todos.length > 0) {
      map.fitBounds(L.latLngBounds(todos), { padding: MARGEN, maxZoom: 15 });
    } else if (campoSeleccionado?.latitud_centro && campoSeleccionado?.longitud_centro) {
      map.flyTo([campoSeleccionado.latitud_centro, campoSeleccionado.longitud_centro], 13);
    }
  }, [lotes, loteSeleccionadoId, campoSeleccionado, mapaListo, mapInstanceRef]);
};

