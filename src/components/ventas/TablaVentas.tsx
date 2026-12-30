// src/components/ventas/TablaVentas.tsx
// Solo muestra las ventas. Si no le pasan onEliminarVenta (el rol no puede borrar),
// no dibuja la columna de acciones ni el botón de borrar.
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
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
import { Scale, Trash2 } from 'lucide-react';
import { Venta, fmtFecha } from '../../types/Venta';

interface TablaVentasProps {
  ventas: Venta[];
  onEliminarVenta?: (ventaId: number) => Promise<boolean>; // 👈 opcional: sin permiso no se pasa
}

export const TablaVentas: React.FC<TablaVentasProps> = ({ ventas, onEliminarVenta }) => {
  const [ventaAEliminar, setVentaAEliminar] = useState<Venta | null>(null);
  const puedeBorrar = !!onEliminarVenta;

  const handleConfirmar = async () => {
    if (!ventaAEliminar || !onEliminarVenta) return;
    const ok = await onEliminarVenta(ventaAEliminar.id);
    if (ok) setVentaAEliminar(null);
  };

  return (
    <>
      <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-gray-900 dark:text-white">
            <Scale className="h-5 w-5 text-gray-500 dark:text-gray-400" /> Historial de ventas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ventas.length === 0 ? (
            <div className="text-center py-10 text-gray-500 dark:text-gray-400">
              No hay ventas registradas para este lote.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gray-200 dark:border-gray-800">
                  <TableHead className="text-gray-900 dark:text-gray-300">Fecha</TableHead>
                  <TableHead className="text-gray-900 dark:text-gray-300">Comprador</TableHead>
                  <TableHead className="text-gray-900 dark:text-gray-300">Calidad</TableHead>
                  <TableHead className="text-gray-900 dark:text-gray-300">Tipo</TableHead>
                  <TableHead className="text-right text-gray-900 dark:text-gray-300">Rollos</TableHead>
                  <TableHead className="text-right text-gray-900 dark:text-gray-300">Kilos</TableHead>
                  <TableHead className="text-right text-gray-900 dark:text-gray-300">Total ($)</TableHead>
                  <TableHead className="text-gray-900 dark:text-gray-300">Estado</TableHead>
                  {puedeBorrar && (
                    <TableHead className="text-right text-gray-900 dark:text-gray-300">Acciones</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {ventas.map((venta) => (
                  <TableRow key={venta.id} className="border-gray-200 dark:border-gray-800">
                    <TableCell className="text-gray-700 dark:text-gray-300">{fmtFecha(venta.fecha)}</TableCell>
                    <TableCell className="font-medium text-gray-900 dark:text-white">{venta.comprador}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          venta.calidad_vendida === 'Excelente'
                            ? 'bg-[#0f7a50]/10 text-[#0f7a50] dark:bg-[#0f7a50]/20 dark:text-[#34d399]'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }
                      >
                        {venta.calidad_vendida}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize text-gray-700 dark:text-gray-300">
                      {venta.tipo_venta.replace('_', ' ')}
                    </TableCell>
                    <TableCell className="text-right text-gray-700 dark:text-gray-300">{venta.cantidad_rollos}</TableCell>
                    <TableCell className="text-right text-gray-700 dark:text-gray-300">
                      {venta.cantidad_kg ? `${venta.cantidad_kg} kg` : '—'}
                    </TableCell>
                    <TableCell className="text-right font-medium text-gray-900 dark:text-white">
                      ${venta.costo_total?.toLocaleString('es-AR')}
                    </TableCell>
                    <TableCell>
                      {venta.pagado ? (
                        <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30">
                          Pagado
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30">
                          Pendiente
                        </Badge>
                      )}
                    </TableCell>
                    {puedeBorrar && (
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setVentaAEliminar(venta)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {puedeBorrar && (
        <AlertDialog open={!!ventaAEliminar} onOpenChange={() => setVentaAEliminar(null)}>
          <AlertDialogContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-gray-900 dark:text-white">¿Eliminar esta venta?</AlertDialogTitle>
              <AlertDialogDescription className="text-gray-500 dark:text-gray-400">
                Estás por eliminar la venta a <strong className="text-gray-900 dark:text-white">{ventaAEliminar?.comprador}</strong>.
                <br /><br />
                Los rollos volverán al stock. Esta acción no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700">
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmar} className="bg-red-600 hover:bg-red-700 text-white">
                Sí, eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
};
