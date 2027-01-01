// src/components/lotes/PanelMetadataNDVI.tsx
// Solo muestra de qué satélite y de qué fecha es la imagen NDVI del lote, y si hubo un corte después.
import React from 'react';
import { MetadataImagenLote } from '../../types/NdviImagen';
import { formatearFechaCorta } from '../../utils/lotesMapa.utils';

interface PanelMetadataNDVIProps {
  meta: MetadataImagenLote;
}

export const PanelMetadataNDVI: React.FC<PanelMetadataNDVIProps> = ({ meta }) => (
  <div className="absolute top-2 left-12 z-[1000] max-w-xs bg-white/95 dark:bg-gray-900/95 backdrop-blur px-3 py-2 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-xs space-y-1">
    <p className="font-semibold text-gray-800 dark:text-gray-100">
      {meta.fuente === 'gee_radar' ? '📡 Sentinel-1 Radar (GEE)' : '🛰️ Sentinel-2 Óptico (Copernicus)'}
    </p>
    <p className="text-gray-600 dark:text-gray-300">
      {meta.loteNombre}: captura del {formatearFechaCorta(meta.fecha)}
    </p>
    {meta.cortePosterior && (
      <p className="text-amber-600 dark:text-amber-400">
        ⚠️ Corte registrado el {formatearFechaCorta(meta.cortePosterior)} (posterior a esta imagen).
      </p>
    )}
  </div>
);
