import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, AlertCircle, CheckCircle, Clock, MapPin } from 'lucide-react';
import { AlertaItem, getEstadoColor, getPrioridadColor } from '../../types/Alerta';
import { formatearNDVI } from '../../utils/geo.utils';

interface AlertaCardProps {
  alerta: AlertaItem;
  onMarcarAtendida: (id: number) => void;
}

const getSemaforoIcon = (semaforo: string) => {
  switch (semaforo) {
    case '🟢 Corte':
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case '🟡 Esperar':
      return <Clock className="h-5 w-5 text-yellow-500" />;
    case '🔴 Riesgo':
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    default:
      return <Bell className="h-5 w-5 text-gray-500" />;
  }
};

export const AlertaCard: React.FC<AlertaCardProps> = ({ alerta, onMarcarAtendida }) => {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="mt-1">{getSemaforoIcon(alerta.semaforo)}</div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">{alerta.tipo}</h3>
              <Badge className={`${getPrioridadColor(alerta.prioridad)} border`}>
                {alerta.prioridad}
              </Badge>
              <Badge className={`${getEstadoColor(alerta.estado)} text-white`}>
                {alerta.estado}
              </Badge>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{alerta.mensaje}</p>

            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {alerta.lote}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {alerta.fecha}
              </span>
              {alerta.ndvi != null && (
                <span className="flex items-center gap-1">
                  📊 NDVI: {formatearNDVI(alerta.ndvi)}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            {alerta.estado === 'Pendiente' && (
              <Button
                variant="outline"
                size="sm"
                className="text-green-600 border-green-200 hover:bg-green-50"
                onClick={() => onMarcarAtendida(alerta.id)}
              >
                Marcar atendida
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
