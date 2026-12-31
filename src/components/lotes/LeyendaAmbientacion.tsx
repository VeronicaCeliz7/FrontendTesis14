// src/components/lotes/LeyendaAmbientacion.tsx
// Solo muestra la leyenda de las 5 zonas con sus hectáreas. Si le pasan onRegenerar, muestra el botón.
import React from 'react';
import { Ambientacion, COLORES_ZONAS } from '../../types/Ambientacion';

interface LeyendaAmbientacionProps {
  ambientacion: Ambientacion;
  cargando?: boolean;
  onRegenerar?: () => void; // opcional: sin permiso no se pasa
}

const fecha = (iso: string) => {
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
};

const NOMBRES: Record<number, string> = {
  1: 'Zona 1 · rinde menos',
  2: 'Zona 2',
  3: 'Zona 3',
  4: 'Zona 4',
  5: 'Zona 5 · rinde más',
};

export const LeyendaAmbientacion: React.FC<LeyendaAmbientacionProps> = ({ ambientacion, cargando, onRegenerar }) => (
  <div className="absolute top-12 right-2 z-[1000] w-60 bg-white/95 dark:bg-gray-900/95 backdrop-blur px-3 py-2 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-xs">
    <p className="font-semibold text-gray-800 dark:text-gray-100 mb-1">Ambientación</p>
    <ul className="space-y-1">
      {ambientacion.resumen.zonas
        .slice()
        .reverse()
        .map((z) => (
          <li key={z.zona} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: COLORES_ZONAS[z.zona] }} />
            <span className="flex-1 text-gray-700 dark:text-gray-200">{NOMBRES[z.zona]}</span>
            <span className="font-medium text-gray-900 dark:text-white">{z.hectareas.toFixed(1)} ha</span>
          </li>
        ))}
    </ul>
    <p className="mt-2 text-gray-500 dark:text-gray-400">
      Con {ambientacion.resumen.escenas_usadas} imágenes, del {fecha(ambientacion.desde)} al {fecha(ambientacion.hasta)}.
    </p>
    {onRegenerar && (
      <button
        type="button"
        onClick={onRegenerar}
        disabled={cargando}
        className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-700 px-2 py-1 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50"
      >
        {cargando ? 'Calculando...' : 'Recalcular con imágenes nuevas'}
      </button>
    )}
  </div>
);
