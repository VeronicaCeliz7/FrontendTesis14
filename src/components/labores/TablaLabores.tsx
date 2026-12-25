import React from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { ArrowUpDown, Eye, Pencil, Trash2 } from 'lucide-react';
import { Labor, colorCategoria, fmtDecimal } from '../../types/Labor';

interface TablaLaboresProps {
  labores: Labor[];
  columnasVisibles: string[];
  ordenPor: string;
  onOrden: (col: string) => void;
  onVerDetalle: (labor: Labor) => void;
  onEditar: (labor: Labor) => void;
  onEliminar: (labor: Labor) => void;
  onAbrirArchivo: (url: string) => void;
}

export const TablaLabores: React.FC<TablaLaboresProps> = ({
  labores,
  columnasVisibles,
  ordenPor,
  onOrden,
  onVerDetalle,
  onEditar,
  onEliminar,
  onAbrirArchivo,
}) => {
  const ver = (col: string) => columnasVisibles.includes(col);

  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
      <Table>
        <TableHeader>
          <TableRow className="border-gray-200 dark:border-gray-800">
            {ver('fecha') && (
              <TableHead
                className="cursor-pointer select-none text-gray-900 dark:text-gray-300"
                onClick={() => onOrden('fecha')}
              >
                <div className="flex items-center gap-1">
                  Fecha
                  {ordenPor === 'fecha' && <ArrowUpDown className="h-3 w-3" />}
                </div>
              </TableHead>
            )}
            {ver('categoria') && (
              <TableHead
                className="cursor-pointer select-none text-gray-900 dark:text-gray-300"
                onClick={() => onOrden('categoria')}
              >
                <div className="flex items-center gap-1">
                  Categoría
                  {ordenPor === 'categoria' && <ArrowUpDown className="h-3 w-3" />}
                </div>
              </TableHead>
            )}
            {ver('tipo') && (
              <TableHead
                className="cursor-pointer select-none text-gray-900 dark:text-gray-300"
                onClick={() => onOrden('tipo')}
              >
                <div className="flex items-center gap-1">
                  Tipo
                  {ordenPor === 'tipo' && <ArrowUpDown className="h-3 w-3" />}
                </div>
              </TableHead>
            )}
            {ver('maquina') && <TableHead className="text-gray-900 dark:text-gray-300">Máquina</TableHead>}
            {ver('cantidad') && (
              <TableHead
                className="cursor-pointer select-none text-gray-900 dark:text-gray-300"
                onClick={() => onOrden('cantidad')}
              >
                <div className="flex items-center gap-1">
                  Cantidad
                  {ordenPor === 'cantidad' && <ArrowUpDown className="h-3 w-3" />}
                </div>
              </TableHead>
            )}
            {ver('calidad') && <TableHead className="text-gray-900 dark:text-gray-300">Calidad</TableHead>}
            {ver('operador') && <TableHead className="text-gray-900 dark:text-gray-300">Operador</TableHead>}
            {ver('hectareas') && <TableHead className="text-gray-900 dark:text-gray-300">Hectáreas</TableHead>}
            {ver('clima') && <TableHead className="text-gray-900 dark:text-gray-300">Clima</TableHead>}
            {ver('archivos') && <TableHead className="text-gray-900 dark:text-gray-300">Archivos</TableHead>}
            {ver('acciones') && <TableHead className="text-right text-gray-900 dark:text-gray-300">Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {labores.map((labor) => {
            const adjuntos = [
              ...(labor.metadata?.receta_url ? [labor.metadata.receta_url] : []),
              ...(labor.metadata?.fotos || []),
            ];

            return (
              <TableRow
                key={labor.id}
                className="border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
              >
                {ver('fecha') && (
                  <TableCell className="whitespace-nowrap text-gray-700 dark:text-gray-300">
                    {new Date(labor.fecha).toLocaleDateString('es-AR')}
                  </TableCell>
                )}
                {ver('categoria') && (
                  <TableCell>
                    <Badge className={colorCategoria(labor.categoria)}>{labor.categoria}</Badge>
                  </TableCell>
                )}
                {ver('tipo') && (
                  <TableCell className="font-medium text-gray-900 dark:text-white">{labor.tipo}</TableCell>
                )}
                {ver('maquina') && (
                  <TableCell className="text-gray-700 dark:text-gray-300">
                    {labor.metadata?.tipo_maquina || labor.metadata?.maquinaria || '—'}
                    {labor.metadata?.clasificacion && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                        ({labor.metadata.clasificacion})
                      </span>
                    )}
                  </TableCell>
                )}
                {ver('cantidad') && (
                  <TableCell className="text-gray-700 dark:text-gray-300">
                    {labor.metadata?.cantidad_total ? `${labor.metadata.cantidad_total}` : '—'}
                  </TableCell>
                )}
                {ver('calidad') && (
                  <TableCell>
                    {labor.metadata?.calidad ? (
                      <div className="flex gap-2 text-xs text-gray-700 dark:text-gray-300">
                        {labor.metadata.calidad.excelente ? (
                          <span>E: {labor.metadata.calidad.excelente}</span>
                        ) : null}
                        {labor.metadata.calidad.media ? (
                          <span>M: {labor.metadata.calidad.media}</span>
                        ) : null}
                      </div>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                )}
                {ver('operador') && (
                  <TableCell className="text-gray-700 dark:text-gray-300">
                    {labor.metadata?.operador || '—'}
                  </TableCell>
                )}
                {ver('hectareas') && (
                  <TableCell className="text-gray-700 dark:text-gray-300">
                    {labor.metadata?.hectareas ? `${labor.metadata.hectareas} ha` : '—'}
                  </TableCell>
                )}
                {ver('clima') && (
                  <TableCell className="text-gray-700 dark:text-gray-300">
                    {labor.clima?.lluvia_ultimos_3_dias !== undefined ? (
                      <div className="flex gap-2 text-xs">
                        <span>{fmtDecimal(labor.clima.lluvia_ultimos_3_dias)}mm</span>
                        <span>{fmtDecimal(labor.clima.temp_max_ultimos_3_dias)}°C</span>
                      </div>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                )}
                {ver('archivos') && (
                  <TableCell>
                    <div className="flex gap-2 text-xs">
                      {adjuntos.length > 0 ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onAbrirArchivo(adjuntos[0])}
                            className="text-blue-600 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            Ver archivo
                          </button>
                          {adjuntos.length > 1 && (
                            <span className="text-gray-600 dark:text-gray-400">+{adjuntos.length - 1}</span>
                          )}
                        </>
                      ) : (
                        '—'
                      )}
                    </div>
                  </TableCell>
                )}
                {ver('acciones') && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onVerDetalle(labor)}
                        className="hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditar(labor)}
                        className="hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEliminar(labor)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
};
