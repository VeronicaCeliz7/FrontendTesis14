// src/utils/lotesMapa.utils.ts
// Funciones puras para dibujar lotes en Leaflet. No tocan el mapa ni piden datos.
import { parsearPoligono, formatearArea, formatearNDVI } from './geo.utils';

export function formatearFechaCorta(iso: string): string {
  const partes = iso.slice(0, 10).split('-');
  if (partes.length !== 3) return iso || 'fecha sin datos';
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Vértices del lote como [lat, lng] (Leaflet), o null si no tiene polígono.
export function verticesLatLng(poligono: unknown): [number, number][] | null {
  const geo = parsearPoligono(poligono as any);
  if (!geo) return null;
  return geo.coordinates[0].map((p: number[]) => [p[1], p[0]] as [number, number]);
}

// Rectángulo que encierra al lote: [[sur, oeste], [norte, este]].
export function limitesDeLote(poligono: unknown): [[number, number], [number, number]] | null {
  const vertices = verticesLatLng(poligono);
  if (!vertices) return null;
  const lats = vertices.map((v) => v[0]);
  const lngs = vertices.map((v) => v[1]);
  return [
    [Math.min(...lats), Math.min(...lngs)],
    [Math.max(...lats), Math.max(...lngs)],
  ];
}

// Contenido del cartelito que se abre al tocar un lote.
export function htmlPopupLote(lote: any, ndvi: number | undefined | null): string {
  return `
    <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 220px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
        <span style="font-size: 24px;">📍</span>
        <strong style="font-size: 16px;">${escaparHtml(String(lote.nombre || 'Sin nombre'))}</strong>
      </div>
      <hr style="margin: 6px 0; border: 0.5px solid #e5e7eb;">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 8px; font-size: 13px;">
        <span style="color: #6b7280;">📐 Hectáreas</span>
        <span style="font-weight: 500;">${formatearArea(lote.hectareas)} ha</span>
        <span style="color: #6b7280;">📊 NDVI</span>
        <span style="font-weight: 500;">${formatearNDVI(ndvi as any)}</span>
      </div>
    </div>
  `;
}
