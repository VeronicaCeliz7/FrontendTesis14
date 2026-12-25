import * as turf from '@turf/turf';

export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

export const formatearArea = (hectareas: unknown): string => {
  if (hectareas === null || hectareas === undefined) return '0.00';
  const num = typeof hectareas === 'number' ? hectareas : parseFloat(String(hectareas));
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

export const formatearNDVI = (ndvi: unknown): string => {
  if (ndvi === null || ndvi === undefined) return 'N/A';
  const num = typeof ndvi === 'number' ? ndvi : parseFloat(String(ndvi));
  return isNaN(num) ? 'N/A' : num.toFixed(3);
};

export const parsearPoligono = (raw: string | GeoJSONPolygon | null | undefined): GeoJSONPolygon | null => {
  if (!raw) return null;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return parsed?.coordinates?.[0]?.length ? parsed : null;
  } catch {
    return null;
  }
};

export const construirPoligonoYHectareas = (puntos: number[][]): { geojson: GeoJSONPolygon; hectareas: number } => {
  const polygonCoords = [...puntos, puntos[0]];
  const geojson: GeoJSONPolygon = { type: 'Polygon', coordinates: [polygonCoords] };
  const hectareas = turf.area(geojson) / 10000;
  return { geojson, hectareas };
};

export const calcularCentroidePoligonos = (poligonos: (GeoJSONPolygon | null)[]): [number, number] | null => {
  let latSum = 0;
  let lngSum = 0;
  let count = 0;

  poligonos.forEach((geo) => {
    if (!geo) return;
    geo.coordinates[0].forEach(([lng, lat]) => {
      if (typeof lat === 'number' && typeof lng === 'number') {
        lngSum += lng;
        latSum += lat;
        count++;
      }
    });
  });

  return count > 0 ? [latSum / count, lngSum / count] : null;
};
