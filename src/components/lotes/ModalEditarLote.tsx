import React, { useState, useEffect } from 'react';
import { BaseModal } from '../common/BaseModal';

interface ModalEditarLoteProps {
  lote: any | null;
  isUpdating: boolean;
  onClose: () => void;
  onGuardar: (id: number, datos: { nombre: string; hectareas: number; poligono_geojson: any }) => Promise<boolean>;
  onActivarRedibujo: (lote: any) => void;
}

export const ModalEditarLote: React.FC<ModalEditarLoteProps> = ({
  lote,
  isUpdating,
  onClose,
  onGuardar,
  onActivarRedibujo,
}) => {
  const [nombre, setNombre] = useState('');
  const [hectareas, setHectareas] = useState('');

  useEffect(() => {
    if (lote) {
      setNombre(lote.nombre || '');
      setHectareas(lote.hectareas?.toString() || '');
    }
  }, [lote]);

  if (!lote) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onGuardar(lote.id, {
      nombre: nombre.trim(),
      hectareas: parseFloat(hectareas),
      poligono_geojson: lote.poligono_geojson,
    });
    if (ok) onClose();
  };

  return (
    <BaseModal isOpen={!!lote} title="✏️ Editar lote" onClose={isUpdating ? undefined : onClose}>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Nombre del lote *
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0f7a50] bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Hectáreas *
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={hectareas}
            onChange={(e) => setHectareas(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0f7a50] bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            ID del lote (solo lectura)
          </label>
          <input
            type="text"
            value={lote.id}
            disabled
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
          />
        </div>

        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md border border-blue-200 dark:border-blue-800">
          <p className="text-xs text-blue-800 dark:text-blue-200 mb-2">
            💡 ¿El polígono está mal dibujado? Podés redibujarlo manteniendo el mismo lote y su historial.
          </p>
          <button
            type="button"
            onClick={() => onActivarRedibujo(lote)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors text-sm font-medium"
          >
            🔄 Redibujar polígono
          </button>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            disabled={isUpdating}
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isUpdating}
            className="px-4 py-2 bg-[#0f7a50] hover:bg-[#064e3b] disabled:bg-green-400 disabled:cursor-not-allowed text-white rounded-md transition-colors font-medium"
          >
            {isUpdating ? '⏳ Guardando...' : '💾 Guardar cambios'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};
