import React from 'react';
import { MapPin } from 'lucide-react';
import { DecisionCorte } from '../../types/DecisionCorte';
import { formatearArea, formatearNDVI } from '../../utils/geo.utils';
import { SemaforoBadge } from './SemaforoBadge';
import { NdviRadarBadge } from './NdviRadarBadge';

// El panel no sabe de roles: muestra Editar o Eliminar solo si le pasan la acción.
// Quien lo usa decide (según permisos) si la pasa o no.
interface ListaLotesPanelProps {
  lotes: any[];
  loteSeleccionadoId: number | null;
  ultimosNDVI: Map<number, number>;
  decisiones: Map<number, DecisionCorte>;
  cargandoLotes: boolean;
  searchQuery: string;
  onSelectLote: (loteId: number) => void;
  onEditarLote?: (lote: any) => void;
  onEliminarLote?: (loteId: number, nombre: string) => void;
}

export const ListaLotesPanel: React.FC<ListaLotesPanelProps> = ({
  lotes,
  loteSeleccionadoId,
  ultimosNDVI,
  decisiones,
  cargandoLotes,
  searchQuery,
  onSelectLote,
  onEditarLote,
  onEliminarLote,
}) => {
  const hayAcciones = Boolean(onEditarLote || onEliminarLote);
  const busqueda = searchQuery.trim();

  return (
    <div className="flex flex-col min-h-0 lg:max-h-full">
      <div className="flex items-center justify-between mb-2 flex-shrink-0">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Lotes ({lotes.length})
          {busqueda && (
            <span className="ml-1 font-normal text-gray-500 dark:text-gray-400">
              · buscando "{busqueda}"
            </span>
          )}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {lotes.length > 0 ? (
          lotes.map((lote) => {
            const decision = decisiones.get(lote.id);
            const ndviRaw = ultimosNDVI.get(lote.id) ?? decision?.ndvi_actual;
            const ndviFormateado = formatearNDVI(ndviRaw);

            return (
              <div
                key={lote.id}
                onClick={() => onSelectLote(lote.id)}
                className={`rounded-lg p-3 shadow-sm text-sm flex justify-between items-center cursor-pointer hover:shadow-md transition border-l-4 border-l-[#0f7a50] bg-white dark:bg-gray-900 ${
                  loteSeleccionadoId === lote.id ? 'ring-2 ring-[#0f7a50]' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl flex-shrink-0 text-[#0f7a50]">
                    <MapPin size={20} />
                  </span>
                  <div className="truncate">
                    <b className="truncate block text-gray-900 dark:text-white text-sm">
                      {lote.nombre}
                    </b>
                    <span className="text-gray-500 dark:text-gray-400 text-xs">
                      {formatearArea(lote.hectareas)} ha
                      {ndviFormateado !== 'N/A' && <> • NDVI: {ndviFormateado}</>}
                    </span>

                    <SemaforoBadge loteId={lote.id} ndviActual={ndviRaw} />
                    <NdviRadarBadge loteId={lote.id} ndviActual={ndviRaw} />
                  </div>
                </div>

                {hayAcciones && (
                  <div className="flex gap-1 flex-shrink-0 ml-1">
                    {onEditarLote && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditarLote(lote);
                        }}
                        className="text-blue-500 hover:text-blue-700 text-sm px-1"
                        title="Editar lote"
                      >
                        ✏️
                      </button>
                    )}
                    {onEliminarLote && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEliminarLote(lote.id, lote.nombre);
                        }}
                        className="text-red-500 hover:text-red-700 text-sm px-1"
                        title="Eliminar lote"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          cargandoLotes ? (
            <div className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">🔄 Cargando lotes...</div>
          ) : busqueda ? (
            // Sin resultados: que se note, con el texto buscado
            <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 px-3 py-4 text-sm text-center text-amber-800 dark:text-amber-200">
              🔍 Ningún lote ni campo se llama "{busqueda}".
              <br />
              <span className="text-xs text-amber-700 dark:text-amber-300">
                Probá con otro nombre o borrá lo que escribiste en el buscador.
              </span>
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">📭 No hay lotes en este campo</div>
          )
        )}
      </div>
    </div>
  );
};
