// src/components/equipo/TablaMiembros.tsx
// Solo muestra los miembros y deja cambiar rol y activar/desactivar.
// A uno mismo no se le muestran controles (el backend tampoco lo deja).
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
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
import { Users } from 'lucide-react';
import { MiembroEquipo, ROLES_EQUIPO, etiquetaRol } from '../../types/Equipo';
import { RolEmpresa } from '../../context/AuthContext';

interface TablaMiembrosProps {
  miembros: MiembroEquipo[];
  usuarioActualId: number | null;
  deshabilitado?: boolean;
  onCambiarRol: (usuarioId: number, rol: RolEmpresa) => Promise<boolean>;
  onCambiarActivo: (usuarioId: number, activo: boolean) => Promise<boolean>;
}

export const TablaMiembros: React.FC<TablaMiembrosProps> = ({
  miembros,
  usuarioActualId,
  deshabilitado,
  onCambiarRol,
  onCambiarActivo,
}) => {
  const [aDesactivar, setADesactivar] = useState<MiembroEquipo | null>(null);

  const confirmarDesactivar = async () => {
    if (!aDesactivar) return;
    const ok = await onCambiarActivo(aDesactivar.usuario_id, false);
    if (ok) setADesactivar(null);
  };

  const select =
    'h-9 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 text-sm text-gray-900 dark:text-white';

  return (
    <>
      <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-gray-900 dark:text-white">
            <Users className="h-5 w-5 text-gray-500 dark:text-gray-400" /> Miembros ({miembros.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-gray-200 dark:border-gray-800">
                <TableHead>Nombre</TableHead>
                <TableHead>Mail</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {miembros.map((m) => {
                const soyYo = Number(m.usuario_id) === Number(usuarioActualId);
                return (
                  <TableRow
                    key={m.usuario_id}
                    className={`border-gray-200 dark:border-gray-800 ${m.activo ? '' : 'opacity-60'}`}
                  >
                    <TableCell className="font-medium">
                      {m.nombre} {soyYo && <span className="text-xs text-gray-500">(vos)</span>}
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-400">{m.email}</TableCell>
                    <TableCell>
                      {soyYo || !m.activo ? (
                        etiquetaRol(m.rol)
                      ) : (
                        <select
                          value={m.rol}
                          disabled={deshabilitado}
                          onChange={(e) => onCambiarRol(m.usuario_id, e.target.value as RolEmpresa)}
                          className={select}
                        >
                          {ROLES_EQUIPO.map((r) => (
                            <option key={r.valor} value={r.valor}>
                              {r.etiqueta}
                            </option>
                          ))}
                        </select>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={m.activo ? 'default' : 'secondary'}>
                        {m.activo ? 'Activo' : 'Desactivado'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {!soyYo &&
                        (m.activo ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={deshabilitado}
                            onClick={() => setADesactivar(m)}
                          >
                            Desactivar
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={deshabilitado}
                            onClick={() => onCambiarActivo(m.usuario_id, true)}
                          >
                            Reactivar
                          </Button>
                        ))}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={!!aDesactivar} onOpenChange={(abierto) => !abierto && setADesactivar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Desactivar a {aDesactivar?.nombre}?</AlertDialogTitle>
            <AlertDialogDescription>
              Deja de poder entrar a esta empresa. Sus labores y notas quedan guardadas, y lo podés reactivar cuando quieras.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmarDesactivar}>Desactivar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
