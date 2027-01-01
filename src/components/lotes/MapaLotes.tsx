// src/components/lotes/MapaLotes.tsx
// Arma el mapa de lotes juntando piezas. Cada pieza tiene una sola responsabilidad:
//   useMapaBase         → crea el mapa y la capa de lotes
//   usePoligonosLotes   → dibuja los lotes con su cartelito
//   useCentrarMapa      → centra en el lote elegido o en el campo
//   useCapaNDVI         → capa de calor NDVI + datos de la imagen
//   useCapaAmbientacion → zonas del lote elegido + aviso de la historia
// Acá solo quedan los botones y qué panel se muestra.
import React, { useRef } from 'react';
import L from 'leaflet';
import { LeyendaNDVI } from '../common/LeyendaNDVI';
import { LeyendaAmbientacion } from './LeyendaAmbientacion';
import { PanelHistorialLote } from './PanelHistorialLote';
import { PanelMetadataNDVI } from './PanelMetadataNDVI';
import { useMapaBase } from '../../hooks/useMapaBase';
import { usePoligonosLotes } from '../../hooks/usePoligonosLotes';
import { useCentrarMapa } from '../../hooks/useCentrarMapa';
import { useCapaNDVI } from '../../hooks/useCapaNDVI';
import { useCapaAmbientacion } from '../../hooks/useCapaAmbientacion';
import { usePermisos } from '../../hooks/usePermisos';
import { DecisionCorte } from '../../types/DecisionCorte';
import { Campo } from '../../services/campos.service';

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
  const contenedorRef = useRef<HTMLDivElement>(null);
  const permisos = usePermisos();

  const { mapaListo, errorMapa, lotesLayerRef } = useMapaBase(contenedorRef, mapInstanceRef, onMapClick);
  usePoligonosLotes(lotesLayerRef, mapaListo, lotes, ultimosNDVI, decisiones, onSelectLote);
  useCentrarMapa(mapInstanceRef, mapaListo, lotes, loteSeleccionadoId, campoSeleccionado);
  const ndvi = useCapaNDVI(mapInstanceRef, lotes);
  const capaAmb = useCapaAmbientacion(mapInstanceRef, loteSeleccionadoId);

  const metaActiva = loteSeleccionadoId
    ? ndvi.metadata.find((m) => m.loteId === loteSeleccionadoId)
    : ndvi.metadata[0];

  return (
    <div className="min-h-[400px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 relative">
      <div ref={contenedorRef} className="w-full h-full" style={{ backgroundColor: '#e8f0f8' }} />
      <LeyendaNDVI visible={ndvi.visible} />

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

      {ndvi.visible && metaActiva && <PanelMetadataNDVI meta={metaActiva} />}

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

      {/* Ambientación: del lote elegido (tocá el lote en el mapa) */}
      <button
        type="button"
        onClick={capaAmb.visible ? capaAmb.ocultar : capaAmb.mostrar}
        disabled={capaAmb.cargando}
        title={loteSeleccionadoId ? '' : 'Tocá un lote en el mapa para ver su ambientación'}
        className={`absolute bottom-11 left-2 z-[1000] px-3 py-1.5 rounded-lg shadow-lg text-xs font-medium transition-colors disabled:opacity-60 ${
          capaAmb.visible ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-amber-600 hover:bg-amber-700 text-white'
        }`}
      >
        {capaAmb.cargando ? '⏳ Cargando zonas...' : capaAmb.visible ? '❌ Ocultar ambientación' : '🗺️ Ver ambientación'}
      </button>

      <button
        type="button"
        onClick={ndvi.alternar}
        disabled={ndvi.cargando || cargandoLotes}
        className={`absolute bottom-2 left-2 z-[1000] px-3 py-1.5 rounded-lg shadow-lg text-xs font-medium transition-colors ${
          ndvi.visible ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-[#0f7a50] hover:bg-[#064e3b] text-white'
        }`}
      >
        {ndvi.cargando ? '⏳ Cargando capa...' : ndvi.visible ? '❌ Ocultar NDVI' : '🌿 Mostrar NDVI'}
      </button>
    </div>
  );
};
