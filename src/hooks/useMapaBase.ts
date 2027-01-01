// src/hooks/useMapaBase.ts
// Responsabilidad única: crear el mapa de Leaflet una sola vez (fondo satelital + nombres),
// la capa donde van los lotes y el clic en el mapa. Lo destruye al desmontar.
import { useEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const LEAFLET_CDN = ['https://cdnjs.', 'cloudflare', '.com/ajax/libs/leaflet/1.9.4/images'].join('');
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: `${LEAFLET_CDN}/marker-icon-2x.png`,
  iconUrl: `${LEAFLET_CDN}/marker-icon.png`,
  shadowUrl: `${LEAFLET_CDN}/marker-shadow.png`,
});

const GOOGLE_TILES_BASE = ['https://{s}.', 'google', '.com/vt'].join('');
const CENTRO_DEFAULT: [number, number] = [-32.1612, -63.4616];

export const useMapaBase = (
  contenedorRef: RefObject<HTMLDivElement | null>,
  mapInstanceRef: MutableRefObject<L.Map | null>,
  onMapClick: (latlng: L.LatLng) => void
) => {
  const lotesLayerRef = useRef<L.LayerGroup | null>(null);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;

  const [mapaListo, setMapaListo] = useState(false);
  const [errorMapa, setErrorMapa] = useState<string | null>(null);

  useEffect(() => {
    if (!contenedorRef.current || mapInstanceRef.current) return;

    try {
      const map = L.map(contenedorRef.current, { center: CENTRO_DEFAULT, zoom: 13 });
      mapInstanceRef.current = map;

      L.tileLayer(`${GOOGLE_TILES_BASE}/lyrs=s&x={x}&y={y}&z={z}`, {
        attribution: '&copy; Google Maps',
        maxZoom: 21,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      L.tileLayer(`${GOOGLE_TILES_BASE}/lyrs=h&x={x}&y={y}&z={z}`, {
        attribution: '&copy; Google Maps',
        maxZoom: 21,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
        opacity: 0.7,
      }).addTo(map);

      lotesLayerRef.current = L.layerGroup().addTo(map);
      map.on('click', (e: L.LeafletMouseEvent) => onMapClickRef.current(e.latlng));

      setTimeout(() => {
        try { map.invalidateSize(); } catch {}
        setMapaListo(true);
      }, 200);
    } catch (error) {
      setErrorMapa(String(error));
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      lotesLayerRef.current = null;
    };
  }, [contenedorRef, mapInstanceRef]);

  return { mapaListo, errorMapa, lotesLayerRef };
};
