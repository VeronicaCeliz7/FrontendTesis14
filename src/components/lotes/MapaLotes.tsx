import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';
import { LeyendaNDVI } from '../common/LeyendaNDVI';
import { LeyendaAmbientacion } from './LeyendaAmbientacion';
import { PanelHistorialLote } from './PanelHistorialLote';
import { useCapaAmbientacion } from '../../hooks/useCapaAmbientacion';
import { usePermisos } from '../../hooks/usePermisos';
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

interface MetadataImagenLote {
  loteId: number;
  loteNombre: string;
  fecha: string;
  fuente: string;
  cortePosterior: string | null;
}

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

function formatearFechaCorta(iso: string): string {
  const partes = iso.slice(0, 10).split('-');
  if (partes.length !== 3) return iso || 'fecha sin datos';
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const capaNDVIRef = useRef<L.LayerGroup | null>(null);
  const blobUrlsRef = useRef<string[]>([]);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;

  const idsLotes = lotes.map((l) => l.id).join(',');
  const idsLotesRef = useRef(idsLotes);
  idsLotesRef.current = idsLotes;

  const [mapaListo, setMapaListo] = useState(false);
  const [errorMapa, setErrorMapa] = useState<string | null>(null);
  const [mostrarNDVI, setMostrarNDVI] = useState(false);
  const [cargandoNDVI, setCargandoNDVI] = useState(false);
  const [metadataImagenes, setMetadataImagenes] = useState<MetadataImagenLote[]>([]);

  // Ambientación del lote elegido (capa, leyenda y recalcular). Recalcular: encargado o más.
  const permisos = usePermisos();
  const capaAmb = useCapaAmbientacion(mapInstanceRef, loteSeleccionadoId);

  const limpiarBlobUrls = useCallback(() => {
    blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    blobUrlsRef.current = [];
  }, []);

  const quitarCapaNDVI = useCallback(() => {
    capaNDVIRef.current?.remove();
    capaNDVIRef.current = null;
    limpiarBlobUrls();
    setMetadataImagenes([]);
    setMostrarNDVI(false);
  }, [limpiarBlobUrls]);

  // Inicializar mapa una sola vez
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
      limpiarBlobUrls();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mapInstanceRef, limpiarBlobUrls]);

  // Si cambian los lotes (otro campo), la capa NDVI anterior ya no sirve
  useEffect(() => quitarCapaNDVI, [idsLotes, quitarCapaNDVI]);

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
            <strong style="font-size: 16px;">${escaparHtml(String(lote.nombre || 'Sin nombre'))}</strong>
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

      L.polygon(coords, {
        color: '#0f7a50',
        weight: 3,
        fillColor: '#0f7a50',
        fillOpacity: 0.15,
      })
        .bindPopup(popup)
        .on('popupopen', () => onSelectLote(lote.id))
        .addTo(layer);
    });
  }, [lotes, ultimosNDVI, decisiones, mapaListo, onSelectLote]);

  // Centrar automáticamente en los lotes reales del usuario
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

  // Toggle capa de calor NDVI con lectura de metadata orbital
  const toggleCapaNDVI = useCallback(async () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (capaNDVIRef.current) {
      quitarCapaNDVI();
      toast('🌿 Mapa de calor NDVI desactivado', { icon: 'ℹ️' });
      return;
    }

    if (lotes.length === 0) {
      toast.error('⚠️ No hay lotes para mostrar');
      return;
    }

    setCargandoNDVI(true);
    const idsPedidos = idsLotesRef.current;
    try {
      const grupo = L.layerGroup();
      const metas: MetadataImagenLote[] = [];

      await Promise.all(
        lotes.map(async (lote) => {
          const geo = parsearPoligono(lote.poligono_geojson);
          if (!geo) return;

          try {
            const resp = await api.get(`/ndvi/lote/${lote.id}`, {
              params: { t: Date.now() },
              responseType: 'blob',
            });

            const objectUrl = URL.createObjectURL(resp.data);
            blobUrlsRef.current.push(objectUrl);

            const coords = geo.coordinates[0];
            const lats = coords.map((c) => c[1]);
            const lngs = coords.map((c) => c[0]);

            const overlay = L.imageOverlay(
              objectUrl,
              [
                [Math.min(...lats), Math.min(...lngs)],
                [Math.max(...lats), Math.max(...lngs)],
              ],
              { opacity: 0.72, interactive: false }
            );
            grupo.addLayer(overlay);

            metas.push({
              loteId: lote.id,
              loteNombre: lote.nombre || `Lote ${lote.id}`,
              fecha: String(resp.headers['x-imagen-fecha'] || ''),
              fuente: String(resp.headers['x-imagen-fuente'] || 'copernicus'),
              cortePosterior: resp.headers['x-corte-posterior']
                ? String(resp.headers['x-corte-posterior'])
                : null,
            });
          } catch (err) {
            console.warn(`⚠️ No se pudo cargar imagen NDVI del lote ${lote.id}:`, err);
          }
        })
      );

      // El usuario cambió de campo o salió mientras cargaba
      if (idsPedidos !== idsLotesRef.current || mapInstanceRef.current !== map) {
        limpiarBlobUrls();
        return;
      }

      if (metas.length === 0) {
        toast.error('⚠️ No hay imágenes satelitales disponibles para estos lotes');
        return;
      }

      grupo.addTo(map);
      capaNDVIRef.current = grupo;
      setMetadataImagenes(metas);
      setMostrarNDVI(true);
      toast.success(`🌿 NDVI activado en ${metas.length} lote(s)`);
    } finally {
      setCargandoNDVI(false);
    }
  }, [lotes, mapInstanceRef, quitarCapaNDVI, limpiarBlobUrls]);

  const metaActiva = loteSeleccionadoId
    ? metadataImagenes.find((m) => m.loteId === loteSeleccionadoId)
    : metadataImagenes[0];

  return (
    <div className="min-h-[400px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 relative">
      <div ref={mapContainerRef} className="w-full h-full" style={{ backgroundColor: '#e8f0f8' }} />
      <LeyendaNDVI visible={mostrarNDVI} />

      {capaAmb.visible && capaAmb.ambientacion && (
        <LeyendaAmbientacion
          ambientacion={capaAmb.ambientacion}
          cargando={capaAmb.cargando}
          onRegenerar={permisos.lotes.editar ? capaAmb.regenerar : undefined}
        />
      )}

      {capaAmb.sinAmbientacion && (
        <PanelHistorialLote
          historial={capaAmb.historial}
          pidiendo={capaAmb.pidiendoHistorial}
          cargando={capaAmb.cargando}
          onPreparar={permisos.lotes.editar ? capaAmb.prepararHistorial : undefined}
          onGenerar={permisos.lotes.editar ? capaAmb.regenerar : undefined}
          onCerrar={capaAmb.cerrarAviso}
        />
      )}

      {mostrarNDVI && metaActiva && (
        <div className="absolute top-2 left-12 z-[1000] max-w-xs bg-white/95 dark:bg-gray-900/95 backdrop-blur px-3 py-2 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-xs space-y-1">
          <p className="font-semibold text-gray-800 dark:text-gray-100">
            {metaActiva.fuente === 'gee_radar'
              ? '📡 Sentinel-1 Radar (GEE)'
              : '🛰️ Sentinel-2 Óptico (Copernicus)'}
          </p>
          <p className="text-gray-600 dark:text-gray-300">
            {metaActiva.loteNombre}: captura del {formatearFechaCorta(metaActiva.fecha)}
          </p>
          {metaActiva.cortePosterior && (
            <p className="text-amber-600 dark:text-amber-400">
              ⚠️ Corte registrado el {formatearFechaCorta(metaActiva.cortePosterior)} (posterior a esta imagen).
            </p>
          )}
        </div>
      )}

      {errorMapa && (
        <div className="absolute inset-0 z-[1001] flex items-center justify-center bg-white/90 dark:bg-gray-900/90 text-sm text-red-600">
          ❌ Error: {errorMapa}
        </div>
      )}

      {cargandoLotes && (
        <div className="absolute top-2 right-2 z-[1000] px-3 py-1.5 rounded-lg bg-white dark:bg-gray-900 shadow text-xs text-gray-700 dark:text-gray-200">
          🔄 Cargando...
        </div>
      )}

      {/* Ambientación: solo con un lote elegido (tocá el lote en el mapa) */}
      <button
        type="button"
        onClick={capaAmb.visible ? capaAmb.ocultar : capaAmb.mostrar}
        disabled={capaAmb.cargando}
        title={loteSeleccionadoId ? '' : 'Tocá un lote en el mapa para ver su ambientación'}
        className={`absolute bottom-11 left-2 z-[1000] px-3 py-1.5 rounded-lg shadow-lg text-xs font-medium transition-colors disabled:opacity-60 ${
          capaAmb.visible
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-amber-600 hover:bg-amber-700 text-white'
        }`}
      >
        {capaAmb.cargando ? '⏳ Cargando zonas...' : capaAmb.visible ? '❌ Ocultar ambientación' : '🗺️ Ver ambientación'}
      </button>

      <button
        type="button"
        onClick={toggleCapaNDVI}
        disabled={cargandoNDVI || cargandoLotes}
        className={`absolute bottom-2 left-2 z-[1000] px-3 py-1.5 rounded-lg shadow-lg text-xs font-medium transition-colors ${
          mostrarNDVI
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-[#0f7a50] hover:bg-[#064e3b] text-white'
        }`}
      >
        {cargandoNDVI ? '⏳ Cargando capa...' : mostrarNDVI ? '❌ Ocultar NDVI' : '🌿 Mostrar NDVI'}
      </button>
    </div>
  );
};
