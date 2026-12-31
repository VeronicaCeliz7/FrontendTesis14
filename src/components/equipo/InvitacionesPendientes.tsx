// src/components/equipo/InvitacionesPendientes.tsx
// Solo muestra las invitaciones que esperan que la persona se registre, con botón para cancelar.
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Mail } from 'lucide-react';
import { InvitacionPendiente, etiquetaRol } from '../../types/Equipo';

interface InvitacionesPendientesProps {
  invitaciones: InvitacionPendiente[];
  deshabilitado?: boolean;
  onCancelar: (invitacionId: number) => Promise<boolean>;
}

// created_at es fecha con hora (TIMESTAMP), así que se muestra en hora local sin corrimiento de día.
const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const InvitacionesPendientes: React.FC<InvitacionesPendientesProps> = ({
  invitaciones,
  deshabilitado,
  onCancelar,
}) => {
  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2 text-gray-900 dark:text-white">
          <Mail className="h-5 w-5 text-gray-500 dark:text-gray-400" /> Invitaciones pendientes ({invitaciones.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {invitaciones.length === 0 ? (
          <div className="text-center py-6 text-gray-500 dark:text-gray-400">No hay invitaciones esperando.</div>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {invitaciones.map((inv) => (
              <li key={inv.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">{inv.email}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {etiquetaRol(inv.rol)} · invitado el {fechaCorta(inv.created_at)}
                  </div>
                </div>
                <Button variant="outline" size="sm" disabled={deshabilitado} onClick={() => onCancelar(inv.id)}>
                  Cancelar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
