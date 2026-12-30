import { useState, useRef } from 'react';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { useCamposYLotes } from '../hooks/useCamposYLotes';
import { useDibujoPoligono } from '../hooks/useDibujoPoligono';
import { MapaLotes } from '../components/lotes/MapaLotes';
import { ListaLotesPanel } from '../components/lotes/ListaLotesPanel';
import { ModalEditarLote } from '../components/lotes/ModalEditarLote';
import { ModalGraficoLote } from '../components/lotes/ModalGraficoLote';
import { ModalTextoSimple } from '../components/common/ModalTextoSimple';
import { BaseModal } from '../components/common/BaseModal';
import { useBusqueda } from '../context/BusquedaContext';

interface LotesPageProps {
  searchQuery?: string;
}

const LotesPage = ({ searchQuery: searchQueryProp }: LotesPageProps) => {
  // El texto llega del buscador del encabezado (BusquedaContext).
  // Si alguien pasa la prop, tiene prioridad.
  const { texto } = useBusqueda();
  const searchQuery = searchQueryProp ?? texto;

  const mapInstanceRef = useRef<L.Map | null>(null);

  const {
    campos,
    campoSeleccionado,
    setCampoSeleccionado,
    lotes,
    filteredLotes,
    ultimosNDVI,
    decisiones,
    cargandoCampos,
    cargandoLotes,
    isUpdating,
    permisos, // 👈 qué puede hacer el usuario según su rol
    agregarCampo,
    agregarLote,
    editarLote,
    borrarLote,
  } = useCamposYLotes(searchQuery);

  const {
    modoDibujo,
    puntos,
    redibujandoLote,
    agregarPunto,
    iniciarDibujo,
    iniciarRedibujo,
    cancelarDibujo,
    obtenerGeometriaCalculada,
  } = useDibujoPoligono(mapInstanceRef);

  const [loteSeleccionadoId, setLoteSeleccionadoId] = useState<number | null>(null);
  const [loteEditando, setLoteEditando] = useState<any | null>(null);
  const [loteGraficoId, setLoteGraficoId] = useState<number | null>(null);
  const [modalNombreLote, setModalNombreLote] = useState(false);
  const [nombreNuevoLote, setNombreNuevoLote] = useState('');
  const [modalNuevoCampo, setModalNuevoCampo] = useState(false);
  const [nombreNuevoCampo, setNombreNuevoCampo] = useState('');

  const handleTerminarDibujo = async () => {
    const geom = obtenerGeometriaCalculada();
    if (!geom) return;

    if (redibujandoLote) {
      const ok = await editarLote(redibujandoLote.id, {
        nombre: redibujandoLote.nombre,
        hectareas: geom.hectareas,
        poligono_geojson: geom.geojson,
      });
      if (ok) cancelarDibujo();
      return;
    }

    setNombreNuevoLote('');
    setModalNombreLote(true);
  };

  const handleGuardarNuevoLote = async () => {
    if (!nombreNuevoLote.trim()) return toast.error('El nombre es obligatorio');
    const geom = obtenerGeometriaCalculada();
    if (!geom) return;

    const ok = await agregarLote(nombreNuevoLote, geom.geojson, geom.hectareas);
    if (ok) {
      setModalNombreLote(false);
      setNombreNuevoLote('');
      cancelarDibujo();
    }
  };

  const handleCrearCampo = async () => {
    if (!nombreNuevoCampo.trim()) return;
    const ok = await agregarCampo(nombreNuevoCampo);
    if (ok) {
      setModalNuevoCampo(false);
      setNombreNuevoCampo('');
    }
  };

  const abrirNuevoCampo = () => {
    setNombreNuevoCampo('');
    setModalNuevoCampo(true);
  };

  const handleEliminarLote = async (id: number, nombre: string) => {
    if (!window.confirm(`¿Seguro que querés eliminar el lote "${nombre}"?`)) return;
    await borrarLote(id, nombre);
    if (loteSeleccionadoId === id) setLoteSeleccionadoId(null);
  };

  const loteGrafico = lotes.find((l: any) => l.id === loteGraficoId) || null;
  const mostrarBienvenida = !cargandoCampos && campos.length === 0 && !modalNuevoCampo;

  return (
    <div className="h-full flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2 flex-shrink-0">
        <h1 className="text-lg sm:text-2xl font-extrabold text-gray-900 dark:text-white">Mis lotes</h1>
        <div className="flex gap-2">
          {!modoDibujo ? (
            permisos.lotes.crear && (
              <button
                type="button"
                onClick={() => (campoSeleccionado ? iniciarDibujo() : toast.error('⚠️ Primero seleccioná o creá un campo'))}
                disabled={isUpdating || !campoSeleccionado}
                className="bg-[#0f7a50] hover:bg-[#064e3b] disabled:opacity-50 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors"
              >
                ✏️ Dibujar
              </button>
            )
          ) : (
            <>
              <button type="button" onClick={handleTerminarDibujo} className="bg-[#0f7a50] hover:bg-[#064e3b] text-white px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium">
                ✅ Terminar
              </button>
              <button type="button" onClick={cancelarDibujo} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium">
                ❌ Cancelar
              </button>
            </>
          )}
        </div>
      </header>

      <section className="flex gap-2 flex-shrink-0">
        <select
          className="px-3 py-1.5 border rounded-lg text-sm flex-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          value={campoSeleccionado?.id?.toString() ?? ''}
          onChange={(e) => {
            const id = e.target.value === '' ? null : parseInt(e.target.value);
            setCampoSeleccionado(campos.find((c: any) => c.id === id) || null);
            setLoteSeleccionadoId(null);
          }}
        >
          <option value="">-- Seleccionar campo --</option>
          {campos.map((campo: any) => (
            <option key={campo.id} value={campo.id.toString()}>📍 {campo.nombre}</option>
          ))}
        </select>
        {permisos.campos.crear && (
          <button
            type="button"
            onClick={abrirNuevoCampo}
            className="bg-gray-200 dark:bg-gray-700 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            + Campo
          </button>
        )}
      </section>

      {modoDibujo && (
        <p className={`p-2 text-center text-xs rounded-lg flex-shrink-0 ${redibujandoLote ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'}`}>
          {redibujandoLote
            ? `🔄 Redibujando "${redibujandoLote.nombre}" — ${puntos.length} puntos`
            : `✏️ Modo dibujo: hacé clic en el mapa (${puntos.length} puntos)`}
        </p>
      )}

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-3 min-h-[500px]">
        <MapaLotes
          mapInstanceRef={mapInstanceRef}
          campoSeleccionado={campoSeleccionado}
          lotes={lotes}
          loteSeleccionadoId={loteSeleccionadoId}
          ultimosNDVI={ultimosNDVI}
          decisiones={decisiones}
          cargandoLotes={cargandoLotes}
          onMapClick={agregarPunto}
          onSelectLote={setLoteSeleccionadoId}
        />

        <ListaLotesPanel
          lotes={filteredLotes}
          loteSeleccionadoId={loteSeleccionadoId}
          ultimosNDVI={ultimosNDVI}
          decisiones={decisiones}
          cargandoLotes={cargandoLotes}
          searchQuery={searchQuery}
          onSelectLote={(id) => { setLoteSeleccionadoId(id); setLoteGraficoId(id); }}
          onEditarLote={permisos.lotes.editar ? setLoteEditando : undefined}
          onEliminarLote={permisos.lotes.borrar ? handleEliminarLote : undefined}
        />
      </main>

      <ModalGraficoLote lote={loteGrafico} onClose={() => setLoteGraficoId(null)} />

      <ModalEditarLote
        lote={loteEditando}
        isUpdating={isUpdating}
        onClose={() => setLoteEditando(null)}
        onGuardar={editarLote}
        onActivarRedibujo={(lote) => { setLoteEditando(null); iniciarRedibujo(lote); }}
      />

      <ModalTextoSimple
        isOpen={modalNombreLote}
        title="📝 Nombrar el lote"
        description="Ingresá un nombre para el nuevo lote"
        placeholder="Ej: Potrero Norte"
        value={nombreNuevoLote}
        submitLabel="💾 Guardar lote"
        isUpdating={isUpdating}
        onChange={setNombreNuevoLote}
        onConfirm={handleGuardarNuevoLote}
        onClose={() => setModalNombreLote(false)}
      />

      <ModalTextoSimple
        isOpen={modalNuevoCampo}
        title="📝 Nombrá tu campo"
        description="Poné un nombre para identificarlo"
        placeholder="Ej: Campo Norte"
        value={nombreNuevoCampo}
        submitLabel="💾 Crear campo"
        isUpdating={isUpdating}
        onChange={setNombreNuevoCampo}
        onConfirm={handleCrearCampo}
        onClose={() => setModalNuevoCampo(false)}
      />

      <BaseModal isOpen={mostrarBienvenida} maxWidthClass="max-w-sm" zIndexClass="z-[9998]">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">🌾 Cargá tu campo</h2>
        {permisos.campos.crear ? (
          <>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5 leading-relaxed">
              Un campo es tu establecimiento. Le ponés un nombre y después dibujás los lotes adentro.
            </p>
            <button
              type="button"
              onClick={abrirNuevoCampo}
              className="w-full bg-[#0f7a50] hover:bg-[#064e3b] text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
            >
              + Cargar mi primer campo
            </button>
          </>
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            Todavía no hay campos cargados en esta empresa. Pedile al dueño o al encargado que cargue el primero.
          </p>
        )}
      </BaseModal>
    </div>
  );
};

export default LotesPage;
