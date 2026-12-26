import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { useAlertas } from '../hooks/useAlertas';
import { AlertaCard } from '../components/alertas/AlertaCard';

const AlertasPage = () => {
  const {
    alertas,
    cargando,
    error,
    cantidadPendientes,
    recargarAlertas,
    marcarComoAtendida,
    marcarTodasComoLeidas,
  } = useAlertas();

  if (cargando) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto" />
          <p className="mt-4 text-gray-600">Cargando alertas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center text-red-600">
          <p className="text-4xl mb-2">❌</p>
          <p className="text-lg font-semibold">{error}</p>
          <button
            onClick={recargarAlertas}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Alertas de Corte
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Alertas para cortar la alfalfa según NDVI
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1">
            {cantidadPendientes} pendientes
          </Badge>
          <Button variant="outline" onClick={marcarTodasComoLeidas}>
            Marcar todo como leído
          </Button>
        </div>
      </div>

      {alertas.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Bell className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No hay alertas</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Las alertas aparecerán aquí cuando se analicen los lotes
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alertas.map((alerta) => (
            <AlertaCard
              key={alerta.id}
              alerta={alerta}
              onMarcarAtendida={marcarComoAtendida}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AlertasPage;
