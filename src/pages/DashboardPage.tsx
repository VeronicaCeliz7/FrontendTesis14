// src/pages/DashboardPage.tsx
// Pantalla de inicio "Stock y ventas". Los permisos vienen de useVentasYStock:
// sin ventas.cargar no se ve "Registrar venta"; sin ventas.borrar no se ve el tacho.
import { useState } from 'react';
import { useVentasYStock } from '../hooks/useVentasYStock';
import { TarjetasStock } from '../components/ventas/TarjetasStock';
import { TablaVentas } from '../components/ventas/TablaVentas';
import VentaModal from '../components/forms/VentaModal';
import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Plus } from 'lucide-react';

const DashboardPage = () => {
  const {
    lotes,
    loteSeleccionadoId,
    setLoteSeleccionadoId,
    loteActual,
    stock,
    ventas,
    cargando,
    recargarDatos,
    borrarVenta,
    permisos,
  } = useVentasYStock();

  const [modalVentaAbierto, setModalVentaAbierto] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Stock y ventas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Control de inventario de rollos por lote</p>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={loteSeleccionadoId ? String(loteSeleccionadoId) : ''}
            onValueChange={(v) => setLoteSeleccionadoId(Number(v))}
          >
            <SelectTrigger className="w-[200px] bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700">
              <SelectValue placeholder="Seleccionar lote" />
            </SelectTrigger>
            <SelectContent>
              {lotes.map((lote) => (
                <SelectItem key={lote.id} value={String(lote.id)}>
                  {lote.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {permisos.ventas.cargar && (
            <Button
              onClick={() => setModalVentaAbierto(true)}
              className="bg-[#0f7a50] hover:bg-[#064e3b] text-white"
              disabled={!stock || stock.total.stock === 0}
            >
              <Plus className="mr-2 h-4 w-4" /> Registrar venta
            </Button>
          )}
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0f7a50] mx-auto" />
          <p className="mt-4 text-gray-500 dark:text-gray-400">Cargando datos...</p>
        </div>
      ) : !stock ? (
        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
          No hay datos disponibles para este lote.
        </div>
      ) : (
        <>
          <TarjetasStock stock={stock} />
          <TablaVentas
            ventas={ventas}
            onEliminarVenta={permisos.ventas.borrar ? borrarVenta : undefined}
          />
        </>
      )}

      {permisos.ventas.cargar && loteSeleccionadoId && loteActual && stock && (
        <VentaModal
          // key: al abrir de nuevo el modal arranca limpio y con la fecha de hoy
          key={modalVentaAbierto ? 'abierto' : 'cerrado'}
          isOpen={modalVentaAbierto}
          onClose={() => setModalVentaAbierto(false)}
          onSuccess={recargarDatos}
          loteId={loteSeleccionadoId}
          loteNombre={loteActual.nombre}
          stockExcelente={stock.excelente.stock}
          stockMedia={stock.media.stock}
        />
      )}
    </div>
  );
};

export default DashboardPage;
