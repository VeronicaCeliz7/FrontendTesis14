import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { ModalDetalleLabor } from './ModalDetalleLabor';
import { Labor, LoteSimple, esPdf } from '../../types/Labor';

interface ModalesLaboresProps {
  lotes: LoteSimple[];
  laborDetalle: Labor | null;
  laborAEliminar: Labor | null;
  archivoAbierto: string | null;
  onCerrarDetalle: () => void;
  onCerrarEliminar: () => void;
  onCerrarArchivo: () => void;
  onEditarDesdeDetalle: (labor: Labor) => void;
  onEliminarDesdeDetalle: (labor: Labor) => void;
  onConfirmarEliminar: () => void;
  onAbrirArchivo: (url: string) => void;
  /** 🆕 Abre "Nueva labor" de enrollado para el corte del detalle */
  onCargarEnrolladoDesdeDetalle?: (corte: Labor) => void;
  /** 🆕 Enrollados vinculados al corte que se está viendo */
  enfardadosVinculados?: Labor[];
}

export const ModalesLabores: React.FC<ModalesLaboresProps> = ({
  lotes,
  laborDetalle,
  laborAEliminar,
  archivoAbierto,
  onCerrarDetalle,
  onCerrarEliminar,
  onCerrarArchivo,
  onEditarDesdeDetalle,
  onEliminarDesdeDetalle,
  onConfirmarEliminar,
  onAbrirArchivo,
  onCargarEnrolladoDesdeDetalle,
  enfardadosVinculados = [],
}) => {
  return (
    <>
      <ModalDetalleLabor
        lotes={lotes}
        labor={laborDetalle}
        onClose={onCerrarDetalle}
        onEditar={onEditarDesdeDetalle}
        onEliminar={onEliminarDesdeDetalle}
        onAbrirArchivo={onAbrirArchivo}
        onCargarProduccion={onCargarEnrolladoDesdeDetalle}
        enfardadosVinculados={enfardadosVinculados}
      />

      <Dialog open={!!archivoAbierto} onOpenChange={onCerrarArchivo}>
        <DialogContent className="max-w-4xl max-h-[90vh] bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Vista previa</DialogTitle>
          </DialogHeader>
          {archivoAbierto && (
            <div className="flex items-center justify-center">
              {esPdf(archivoAbierto) ? (
                <iframe src={archivoAbierto} className="w-full h-[70vh] rounded" title="PDF" />
              ) : (
                <img src={archivoAbierto} alt="Adjunto" className="max-w-full max-h-[70vh] object-contain rounded" />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!laborAEliminar} onOpenChange={onCerrarEliminar}>
        <AlertDialogContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-gray-900 dark:text-white">¿Eliminar esta labor?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-500 dark:text-gray-400">
              Estás por eliminar la labor{' '}
              <strong className="text-gray-900 dark:text-white">{laborAEliminar?.tipo}</strong> del{' '}
              <strong className="text-gray-900 dark:text-white">
                {laborAEliminar && new Date(laborAEliminar.fecha).toLocaleDateString('es-AR')}
              </strong>.
              <br /><br />
              Esta acción <strong className="text-gray-900 dark:text-white">no se puede deshacer</strong>.
              {laborAEliminar?.metadata?.fotos && laborAEliminar.metadata.fotos.length > 0 && (
                <><br /><br />También se eliminarán los {laborAEliminar.metadata.fotos.length} archivos adjuntos.</>
              )}
              {laborAEliminar?.metadata?.receta_url && (
                <><br />También se eliminará el archivo principal adjunto.</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmarEliminar} className="bg-red-600 hover:bg-red-700 text-white">
              Sí, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
