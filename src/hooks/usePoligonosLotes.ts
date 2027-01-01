// src/hooks/usePoligonosLotes.ts
// Responsabilidad única: dibujar los polígonos de los lotes con su cartelito,
// y avisar qué lote se eligió cuando se abre el cartelito.
import { useEffect, type MutableRefObject } from 'react';
import L from 'leaflet';
import { DecisionCorte } from '../types/DecisionCorte';
import { verticesLatLng, htmlPopupLote } from '../utils/lotesMapa.utils';

const COLOR_LOTE = '#0f7a50';

export const usePoligonosLotes = (
  lotesLayerRef: MutableRefObject<L.LayerGroup | null>,
  mapaListo: boolean,
  lotes: any[],
  ultimosNDVI: Map<number, number>,
  decisiones: Map<number, DecisionCorte>,
  onSelectLote: (loteId: number) => void
) => {
  useEffect(() => {
    const layer = lotesLayerRef.current;
    if (!layer || !mapaListo) return;
    layer.clearLayers();

    lotes.forEach((lote) => {
      const vertices = verticesLatLng(lote.poligono_geojson);
      if (!vertices) return;

      const ndvi = ultimosNDVI.get(lote.id) ?? decisiones.get(lote.id)?.ndvi_actual;

      L.polygon(vertices, {
        color: COLOR_LOTE,
        weight: 3,
        fillColor: COLOR_LOTE,
        fillOpacity: 0.15,
      })
        .bindPopup(L.popup().setContent(htmlPopupLote(lote, ndvi)))
        .on('popupopen', () => onSelectLote(lote.id))
        .addTo(layer);
    });
  }, [lotesLayerRef, lotes, ultimosNDVI, decisiones, mapaListo, onSelectLote]);
};
