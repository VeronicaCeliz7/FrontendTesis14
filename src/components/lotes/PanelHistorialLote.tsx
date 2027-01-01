// src/components/lotes/PanelHistorialLote.tsx
// Solo muestra el aviso cuando el lote no tiene ambientación: en qué anda su historia de imágenes
// y, si le pasan onPreparar / onGenerar (encargado o más), los botones.
import React from 'react';
import { HistorialLote } from '../../types/Ambientacion';

interface PanelHistorialLoteProps {
  historial: HistorialLote | null;
  pidiendo?: boolean;
  cargando?: boolean;
  onPreparar?: () => void; // sin permiso no se pasa
  onGenerar?: () => void;  // sin permiso no se pasa
  onCerrar: () => void;
}

const MIN_IMAGENES = 3;

export const PanelHistorialLote: React.FC<PanelHistorialLoteProps> = ({
  historial,
  pidiendo,
  cargando,
  onPreparar,
  onGenerar,
  onCerrar,
}) => {
  const boton =
    'mt-2 w-full rounded-md border border-gray-300 dark:border-gray-700 px-2 py-1 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50';

  let cuerpo: React.ReactNode;
  if (!historial) {
    cuerpo = <p className="text-gray-500 dark:text-gray-400">Consultando el lote...</p>;
  } else if (historial.estado === 'pendiente' || historial.estado === 'en_curso') {
    cuerpo = (
      <>
        <p className="text-gray-700 dark:text-gray-200">
          Preparando la historia del lote: bajando el último año de imágenes satelitales.
        </p>
        <div className="mt-2 h-2 w-full rounded bg-gray-200 dark:bg-gray-700 overflow-hidden">
          <div className="h-2 bg-orange-500 transition-all" style={{ width: `${historial.progreso}%` }} />
        </div>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          {historial.estado === 'pendiente' ? 'En espera' : `${historial.progreso}%`} · Cuando termine, las zonas se dibujan solas.
        </p>
      </>
    );
  } else if (historial.estado === 'error') {
    cuerpo = (
      <>
        <p className="text-red-600 dark:text-red-400">No se pudo preparar la historia del lote.</p>
        {historial.mensaje && <p className="mt-1 text-gray-500 dark:text-gray-400">{historial.mensaje}</p>}
        {onPreparar && (
          <button type="button" onClick={onPreparar} disabled={pidiendo} className={boton}>
            {pidiendo ? 'Pidiendo...' : 'Volver a intentar'}
          </button>
        )}
      </>
    );
  } else if (historial.imagenes >= MIN_IMAGENES) {
    // Tiene imágenes (por ejemplo, la historia ya está o se bajó con el script) pero no zonas
    cuerpo = (
      <>
        <p className="text-gray-700 dark:text-gray-200">
          El lote tiene {historial.imagenes} imágenes guardadas, pero todavía no se armaron las zonas.
        </p>
        {historial.mensaje && <p className="mt-1 text-gray-500 dark:text-gray-400">{historial.mensaje}</p>}
        {onGenerar && (
          <button type="button" onClick={onGenerar} disabled={cargando} className={boton}>
            {cargando ? 'Calculando...' : 'Armar las zonas'}
          </button>
        )}
      </>
    );
  } else {
    cuerpo = (
      <>
        <p className="text-gray-700 dark:text-gray-200">
          Para armar las zonas hace falta la historia del lote: el último año de imágenes satelitales.
          {historial.imagenes > 0 && ` Hoy tiene ${historial.imagenes}.`}
        </p>
        {historial.mensaje && <p className="mt-1 text-gray-500 dark:text-gray-400">{historial.mensaje}</p>}
        {onPreparar ? (
          <button type="button" onClick={onPreparar} disabled={pidiendo} className={boton}>
            {pidiendo ? 'Pidiendo...' : 'Preparar historia'}
          </button>
        ) : (
          <p className="mt-1 text-gray-500 dark:text-gray-400">Un encargado o el dueño la puede preparar.</p>
        )}
      </>
    );
  }

  return (
    <div className="absolute top-12 right-2 z-[1000] w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur px-3 py-2 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-xs">
      <div className="flex items-start justify-between mb-1">
        <p className="font-semibold text-gray-800 dark:text-gray-100">Ambientación</p>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          ✕
        </button>
      </div>
      {cuerpo}
    </div>
  );
};
