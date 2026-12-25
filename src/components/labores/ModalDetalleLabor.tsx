import React from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Pencil, Trash2 } from 'lucide-react';
import { Labor, LoteSimple, colorCategoria, esPdf, fmtDecimal } from '../../types/Labor';

interface ModalDetalleLaborProps {
  lotes: LoteSimple[];
  labor: Labor | null;
  onClose: () => void;
  onEditar: (labor: Labor) => void;
  onEliminar: (labor: Labor) => void;
  onAbrirArchivo: (url: string) => void;
}

export const ModalDetalleLabor: React.FC<ModalDetalleLaborProps> = ({
  lotes,
  labor,
  onClose,
  onEditar,
  onEliminar,
  onAbrirArchivo,
}) => {
  if (!labor) return null;

  const adjuntos = [
    ...(labor.metadata?.receta_url ? [labor.metadata.receta_url] : []),
    ...(labor.metadata?.fotos || []),
  ];

  const loteNombre =
    lotes.find((l) => l.id === labor.lote_id)?.nombre || labor.lote_nombre || 'Sin lote';

  return (
    <Dialog open={!!labor} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-xl text-gray-900 dark:text-white">{labor.tipo}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
            <p>{new Date(labor.fecha).toLocaleDateString('es-AR')}</p>
            <p>Lote: {loteNombre}</p>
          </div>

          <Badge className={colorCategoria(labor.categoria)}>{labor.categoria}</Badge>

          {labor.metadata?.tipo_maquina && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Máquina
              </p>
              <p className="text-gray-900 dark:text-gray-200">{labor.metadata.tipo_maquina}</p>
              {labor.metadata.clasificacion && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {labor.metadata.clasificacion}
                </p>
              )}
              {labor.metadata.marca_modelo && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {labor.metadata.marca_modelo}
                </p>
              )}
            </div>
          )}

          {labor.metadata?.cantidad_total && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Producción
              </p>
              <p className="text-gray-900 dark:text-gray-200">
                Total: {labor.metadata.cantidad_total}
              </p>
              {labor.metadata.calidad && (
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {labor.metadata.calidad.excelente ? (
                    <p>Excelente: {labor.metadata.calidad.excelente}</p>
                  ) : null}
                  {labor.metadata.calidad.media ? (
                    <p>Media: {labor.metadata.calidad.media}</p>
                  ) : null}
                </div>
              )}
            </div>
          )}

          {labor.producto && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Insumo
              </p>
              <p className="text-gray-900 dark:text-gray-200">
                {labor.producto}
                {labor.dosis && ` - ${labor.dosis} ${labor.metadata?.unidad || ''}`}
              </p>
              {labor.plaga && (
                <p className="text-xs text-gray-500 dark:text-gray-400">Plaga: {labor.plaga}</p>
              )}
              {labor.semilla && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Variedad: {labor.semilla}
                </p>
              )}
            </div>
          )}

          {(labor.metadata?.operador ||
            labor.metadata?.maquinaria ||
            labor.metadata?.hectareas ||
            labor.metadata?.horas ||
            labor.metadata?.costo) && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Ejecución
              </p>
              <div className="text-gray-900 dark:text-gray-200">
                {labor.metadata.operador && <p>Operador: {labor.metadata.operador}</p>}
                {labor.metadata.maquinaria && <p>Maquinaria: {labor.metadata.maquinaria}</p>}
                {labor.metadata.hectareas && <p>Hectáreas: {labor.metadata.hectareas} ha</p>}
                {labor.metadata.horas && <p>Horas: {labor.metadata.horas} hs</p>}
                {labor.metadata.costo && <p>Costo: ${labor.metadata.costo}</p>}
              </div>
            </div>
          )}

          {labor.clima && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Clima
              </p>
              <div className="text-xs space-y-0.5 text-gray-700 dark:text-gray-300">
                {labor.clima.lluvia_ultimos_3_dias !== undefined && (
                  <p>Lluvia (3 días): {fmtDecimal(labor.clima.lluvia_ultimos_3_dias)} mm</p>
                )}
                {labor.clima.temp_max_ultimos_3_dias !== undefined && (
                  <p>Temp máx (3 días): {fmtDecimal(labor.clima.temp_max_ultimos_3_dias)} °C</p>
                )}
                {labor.clima.lluvia_prox_48h !== undefined && (
                  <p>Lluvia próx 48h: {fmtDecimal(labor.clima.lluvia_prox_48h)} mm</p>
                )}
                {labor.clima.temp_max_prox_3d !== undefined && (
                  <p>Temp máx próx 3d: {fmtDecimal(labor.clima.temp_max_prox_3d)} °C</p>
                )}
              </div>
            </div>
          )}

          {adjuntos.length > 0 && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Archivos ({adjuntos.length})
              </p>
              <div className="space-y-2 mt-1">
                {adjuntos.map((url, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAbrirArchivo(url)}
                      className="text-blue-600 hover:underline text-sm dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Ver archivo {i + 1}
                    </button>
                    {!esPdf(url) && (
                      <img
                        src={url}
                        alt=""
                        className="w-12 h-12 object-cover rounded border dark:border-gray-700 cursor-pointer"
                        onClick={() => onAbrirArchivo(url)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {labor.observaciones && (
            <div>
              <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Observaciones
              </p>
              <p className="italic text-gray-700 dark:text-gray-300">{labor.observaciones}</p>
            </div>
          )}

          <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => onEditar(labor)}
              className="flex-1 border-gray-200 dark:border-gray-800"
            >
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onEliminar(labor)}
              className="flex-1 text-red-600 hover:text-red-700 border-red-200 dark:border-red-900/50 dark:hover:bg-red-950/30 dark:text-red-400"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
