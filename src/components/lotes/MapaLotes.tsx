import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';
import { LeyendaNDVI } from '../common/LeyendaNDVI';
import { DecisionCorte } from '../../types/DecisionCorte';
import { Campo } from '../../services/campos.service';
import {
  parsearPoligono,
  formatearArea,
  formatearNDVI,
} from '../../utils/geo.utils';
import api from '../../lib/axios';

const LEAFLET_CDN = ['https://cdnjs.', 'cloudflare', '.com/ajax/libs/leaflet/1.9.4/images'].join('');
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: `${LEAFLET_CDN}/marker-icon-2x.png`,
  iconUrl: `${LEAFLET_CDN}/marker-icon.png`,
  shadowUrl: `${LEAFLET_CDN}/marker-shadow.png`,
});

const GOOGLE_TILES_BASE = ['https://{s}.', 'google', '.com/vt'].join('');
const CENTRO_DEFAULT: [number, number] = [-32.1612, -63.4616];

interface MapaLotesProps {
  mapInstanceRef: React.MutableRefObject<L.Map | null>;
  campoSeleccionado: Campo | null;
  lotes: any[];
  loteSeleccionadoId: number | null;
  ultimosNDVI: Map<number, number>;
  decisiones: Map<number, DecisionCorte>;
  cargandoLotes: boolean;
  onMapClick: (latlng: L.LatLng) => void;
  onSelectLote: (loteId: number) => void;
}

export const MapaLotes: React.FC<MapaLotesProps> = ({
  mapInstanceRef,
  campoSeleccionado,
  lotes,
  loteSeleccionadoId,
  ultimosNDVI,
  decisiones,
  cargandoLotes,
  onMapClick,
  onSelectLote,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const lotesLayerRef = useRef<L.LayerGroup | null>(null);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;

  const [mapaListo, setMapaListo] = useState(false);
  const [errorMapa, setErrorMapa] = useState<string | null>(null);
  const [mostrarNDVI, setMostrarNDVI] = useState(false);
  const [capaNDVI, setCapaNDVI] = useState<L.Layer | null>(null);

  // Inicializar mapa una sola vez con tus capas originales
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      const map = L.map(mapContainerRef.current, { center: CENTRO_DEFAULT, zoom: 13 });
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
    };
  }, [mapInstanceRef]);

  // Dibujar polígonos de lotes
  useEffect(() => {
    const layer = lotesLayerRef.current;
    if (!layer || !mapaListo) return;
    layer.clearLayers();

    lotes.forEach((lote) => {
      const geojson = parsearPoligono(lote.poligono_geojson);
      if (!geojson) return;

      const coords = geojson.coordinates[0].map((p) => [p[1], p[0]] as [number, number]);
      const ndviVal = ultimosNDVI.get(lote.id) ?? decisiones.get(lote.id)?.ndvi_actual;

      const popup = L.popup().setContent(`
        <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 220px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 24px;">📍</span>
            <strong style="font-size: 16px;">${lote.nombre || 'Sin nombre'}</strong>
          </div>
          <hr style="margin: 6px 0; border: 0.5px solid #e5e7eb;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 8px; font-size: 13px;">
            <span style="color: #6b7280;">📐 Hectáreas</span>
            <span style="font-weight: 500;">${formatearArea(lote.hectareas)} ha</span>
            <span style="color: #6b7280;">📊 NDVI</span>
            <span style="font-weight: 500;">${formatearNDVI(ndviVal)}</span>
          </div>
        </div>
      `);

      popup.on('popupopen', () => onSelectLote(lote.id));

      L.polygon(coords, {
        color: '#0f7a50',
        weight: 3,
        fillColor: '#0f7a50',
        fillOpacity: 0.15,
      })
        .bindPopup(popup)
        .addTo(layer);
    });
  }, [lotes, ultimosNDVI, decisiones, mapaListo, onSelectLote]);

  // Centrar automáticamente en los lotes reales del usuario al entrar, crear o seleccionar
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapaListo) return;

    if (loteSeleccionadoId) {
      const lote = lotes.find((l) => l.id === loteSeleccionadoId);
      const geo = parsearPoligono(lote?.poligono_geojson);
      if (geo) {
        const coords = geo.coordinates[0].map((p) => [p[1], p[0]] as [number, number]);
        map.fitBounds(L.latLngBounds(coords), { padding: new L.Point(40, 40), maxZoom: 16 });
        return;
      }
    }

    const todosLosPuntos: [number, number][] = [];
    lotes.forEach((lote) => {
      const geo = parsearPoligono(lote.poligono_geojson);
      if (geo) {
        geo.coordinates[0].forEach((p) => todosLosPuntos.push([p[1], p[0]]));
      }
    });

    if (todosLosPuntos.length > 0) {
      map.fitBounds(L.latLngBounds(todosLosPuntos), { padding: new L.Point(40, 40), maxZoom: 15 });
    } else if (campoSeleccionado?.latitud_centro && campoSeleccionado?.longitud_centro) {
      map.flyTo([campoSeleccionado.latitud_centro, campoSeleccionado.longitud_centro], 13);
    }
  }, [lotes, loteSeleccionadoId, campoSeleccionado, mapaListo, mapInstanceRef]);

  // Toggle capa de calor NDVI
  const toggleCapaNDVI = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (capaNDVI) {
      map.removeLayer(capaNDVI);
      setCapaNDVI(null);
      setMostrarNDVI(false);
      toast('🌿 Mapa de calor NDVI desactivado', { icon: 'ℹ️' });
      return;
    }

    if (lotes.length === 0) {
      toast.error('⚠️ No hay lotes para mostrar');
      return;
    }

    const baseURL = api.defaults.baseURL || 'http://localhost:3000/api/internal';
    const grupo = L.layerGroup();

    lotes.forEach((lote) => {
      const geo = parsearPoligono(lote.poligono_geojson);
      if (!geo) return;
      const coords = geo.coordinates[0];
      const lats = coords.map((c) => c[1]);
      const lngs = coords.map((c) => c[0]);

      const overlay = L.imageOverlay(
        `${baseURL}/ndvi/lote/${lote.id}?t=${Date.now()}`,
        [
          [Math.min(...lats), Math.min(...lngs)],
          [Math.max(...lats), Math.max(...lngs)],
        ],
        { opacity: 0.7, interactive: false }
      );
      grupo.addLayer(overlay);
    });

    grupo.addTo(map);
    setCapaNDVI(grupo);
    setMostrarNDVI(true);
    toast.success(`🌿 NDVI activado en ${lotes.length} lote(s)`);
  }, [capaNDVI, lotes, mapInstanceRef]);

  return (
    <div className="min-h-[400px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 relative">
      <div ref={mapContainerRef} className="w-full h-full" style={{ backgroundColor: '#e8f0f8' }} />
      <LeyendaNDVI visible={mostrarNDVI} />
      {errorMapa && (
        <div className="absolute inset-0 flex items-center justify-center bg-destructive/10">
          <p className="text-red-600 text-sm">❌ Error: {errorMapa}</p>
        </div>
      )}
      {cargandoLotes && (
        <div className="absolute top-2 right-2 z-[1000] bg-white/95 dark:bg-gray-900/95 px-2 py-1 rounded shadow text-xs text-gray-700 dark:text-gray-300">
          🔄 Cargando...
        </div>
      )}
      <button
        type="button"
        onClick={toggleCapaNDVI}
        className={`absolute bottom-2 left-2 z-[1000] px-3 py-1.5 rounded-lg shadow-lg text-xs font-medium transition-colors ${
          mostrarNDVI ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-[#0f7a50] hover:bg-[#064e3b] text-white'
        }`}
      >
        {mostrarNDVI ? '❌ Ocultar NDVI' : '🌿 Mostrar NDVI'}
      </button>
    </div>
  );
};
