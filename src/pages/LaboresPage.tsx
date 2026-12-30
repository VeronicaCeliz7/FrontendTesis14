import { useState, useMemo } from 'react';
import { useLabores } from '../hooks/useLabores';
import { FiltrosLaboresCard } from '../components/labores/FiltrosLaboresCard';
import { TablaLabores } from '../components/labores/TablaLabores';
import { ModalesLabores } from '../components/labores/ModalesLabores';
import LaborFormModal from '../components/forms/LaborFormModal';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Plus, Settings2, Download } from 'lucide-react';
import { Labor, COLUMNAS_LABORES } from '../types/Labor';
import { usePermisos } from '../hooks/usePermisos';
import toast from 'react-hot-toast';

const LaboresPage = () => {
  const {
    lotes,
    loteSeleccionadoId,
    setLoteSeleccionadoId,
    labores,
    laboresOrdenadas,
    cargando,
    filtroDesde,
    setFiltroDesde,
    filtroHasta,
    setFiltroHasta,
    ordenPor,
    handleOrden,
    columnasVisibles,
    toggleColumna,
    mostrarTodasColumnas,
    restablecerColumnas,
    recargarLabores,
    borrarLabor,
    exportarPDF,
  } = useLabores();

  const [modalCrearAbierto, setModalCrearAbierto] = useState(false);
  const [laborAEditar, setLaborAEditar] = useState<Labor | null>(null);
  const [laborAEliminar, setLaborAEliminar] = useState<Labor | null>(null);
  const [laborDetalle, setLaborDetalle] = useState<Labor | null>(null);
  const [archivoAbierto, setArchivoAbierto] = useState<string | null>(null);
  // 🆕 Corte desde el que se abrió "Cargar enrollado"
  const [corteParaEnrollar, setCorteParaEnrollar] = useState<Labor | null>(null);

  // 🆕 Enrollados vinculados al corte que se está viendo en el detalle
  const enfardadosVinculados = useMemo(() => {
    if (!laborDetalle || laborDetalle.categoria !== 'Corte') return [];
    return labores.filter(
      (l) =>
        l.categoria === 'Enfardado' &&
        Number((l.metadata as any)?.corte_id) === Number(laborDetalle.id)
    );
  }, [labores, laborDetalle]);

  // 🆕 Permisos según el rol en la empresa activa (mismos que el backend)
  // Los permisos salen de un solo lugar (usePermisos), igual que en lotes y ventas
  const permisos = usePermisos();
  const puedeCargar = permisos.labores.cargar; // crear y editar labores: operario o más
  const puedeBorrar = permisos.labores.borrar; // borrar labores: encargado o más

  const editarSiPuede = (labor: Labor) => {
    if (!puedeCargar) return toast.error('Necesitás rol operario o superior para editar');
    setLaborAEditar(labor);
  };
  const eliminarSiPuede = (labor: Labor) => {
    if (!puedeBorrar) return toast.error('Necesitás rol encargado o superior para borrar');
    setLaborAEliminar(labor);
  };

  const handleConfirmarEliminar = async () => {
    if (!laborAEliminar) return;
    const ok = await borrarLabor(laborAEliminar);
    if (ok) setLaborAEliminar(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0f7a50] dark:text-[#34d399]">Labores</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Trazabilidad digital</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                <Settings2 className="mr-2 h-4 w-4" /> Columnas
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.entries(COLUMNAS_LABORES).map(([key, label]) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={columnasVisibles.includes(key)}
                  onCheckedChange={() => toggleColumna(key)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {label}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={false} onSelect={mostrarTodasColumnas}>
                Mostrar todas
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={false} onSelect={restablecerColumnas}>
                Restablecer
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            onClick={exportarPDF}
            disabled={labores.length === 0}
            className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
          >
            <Download className="mr-2 h-4 w-4" /> Exportar PDF
          </Button>

          {puedeCargar && (
            <Button
              onClick={() => setModalCrearAbierto(true)}
              className="bg-[#0f7a50] hover:bg-[#064e3b] text-white"
            >
              <Plus className="mr-2 h-4 w-4" /> Nueva labor
            </Button>
          )}
        </div>
      </div>

      <FiltrosLaboresCard
        lotes={lotes}
        loteSeleccionadoId={loteSeleccionadoId}
        filtroDesde={filtroDesde}
        filtroHasta={filtroHasta}
        onSelectLote={setLoteSeleccionadoId}
        onChangeDesde={setFiltroDesde}
        onChangeHasta={setFiltroHasta}
      />

      {cargando ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Cargando labores...</p>
        </div>
      ) : labores.length === 0 ? (
        <Card className="text-center py-12 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <CardContent>
            <p className="text-gray-500 dark:text-gray-400">No hay labores registradas para este lote.</p>
            {puedeCargar && (
              <Button
                onClick={() => setModalCrearAbierto(true)}
                variant="outline"
                className="mt-4 border-gray-200 dark:border-gray-800"
              >
                <Plus className="mr-2 h-4 w-4" /> Registrar la primera
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <TablaLabores
          labores={laboresOrdenadas}
          columnasVisibles={columnasVisibles}
          ordenPor={ordenPor}
          onOrden={handleOrden}
          onVerDetalle={setLaborDetalle}
          onEditar={editarSiPuede}
          onEliminar={eliminarSiPuede}
          onAbrirArchivo={setArchivoAbierto}
        />
      )}

      {/* Nueva labor */}
      <LaborFormModal
        isOpen={modalCrearAbierto}
        onClose={() => setModalCrearAbierto(false)}
        onSuccess={() => {
          setModalCrearAbierto(false);
          recargarLabores();
        }}
        lotes={lotes}
        laborInicial={null}
        laboresDisponibles={labores}
        loteIdInicial={loteSeleccionadoId ?? null}
      />

      {/* 🆕 Cargar enrollado de un corte: nueva labor ya armada */}
      <LaborFormModal
        isOpen={!!corteParaEnrollar}
        onClose={() => setCorteParaEnrollar(null)}
        onSuccess={() => {
          setCorteParaEnrollar(null);
          recargarLabores();
        }}
        lotes={lotes}
        laborInicial={null}
        laboresDisponibles={labores}
        loteIdInicial={corteParaEnrollar?.lote_id ?? null}
        valoresIniciales={
          corteParaEnrollar
            ? { categoria: 'Enfardado', tipo: 'Rollo', corteId: corteParaEnrollar.id }
            : undefined
        }
        tituloNuevo="Cargar enrollado"
      />

      {/* Editar labor */}
      <LaborFormModal
        isOpen={!!laborAEditar}
        onClose={() => setLaborAEditar(null)}
        onSuccess={() => {
          setLaborAEditar(null);
          recargarLabores();
        }}
        lotes={lotes}
        laborInicial={laborAEditar}
        laboresDisponibles={labores}
      />

      <ModalesLabores
        lotes={lotes}
        laborDetalle={laborDetalle}
        laborAEliminar={laborAEliminar}
        archivoAbierto={archivoAbierto}
        onCerrarDetalle={() => setLaborDetalle(null)}
        onCerrarEliminar={() => setLaborAEliminar(null)}
        onCerrarArchivo={() => setArchivoAbierto(null)}
        onEditarDesdeDetalle={(labor) => {
          if (!puedeCargar) return toast.error('Necesitás rol operario o superior para editar');
          setLaborDetalle(null);
          setLaborAEditar(labor);
        }}
        onEliminarDesdeDetalle={(labor) => {
          if (!puedeBorrar) return toast.error('Necesitás rol encargado o superior para borrar');
          setLaborDetalle(null);
          setLaborAEliminar(labor);
        }}
        onCargarEnrolladoDesdeDetalle={(corte) => {
          if (!puedeCargar) return toast.error('Necesitás rol operario o superior para cargar');
          setLaborDetalle(null);
          setCorteParaEnrollar(corte);
        }}
        enfardadosVinculados={enfardadosVinculados}
        onConfirmarEliminar={handleConfirmarEliminar}
        onAbrirArchivo={setArchivoAbierto}
      />
    </div>
  );
};

export default LaboresPage;
