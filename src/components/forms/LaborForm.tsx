import { useLaborForm } from '../../hooks/useLaborForm';
import { SeccionEnfardado } from './labor/SeccionEnfardado';
import { SeccionInsumos } from './labor/SeccionInsumos';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { FileText, X, Loader2, Eye, Settings2 } from 'lucide-react';
import { Labor, esPdf } from '../../types/Labor';
import {
  CATEGORIAS_TIPOS,
  MAQUINAS_POR_TIPO,
  SELECT_LABOR_CLASS,
  capitalizarPrimera,
  etiquetaCategoria,
} from '../../constants/labores.constants';

interface LaborFormProps {
  loteId: number;
  laborInicial?: Labor | null;
  onSuccess: () => void;
  onCancel: () => void;
  /** 🆕 Opcional: cortes del lote, para enganchar el enfardado */
  cortesDisponibles?: Labor[];
  /** 🆕 Opcional: abrir el formulario ya armado (ej. Enfardado de un corte) */
  valoresIniciales?: { categoria?: string; tipo?: string; corteId?: number | null };
}

const LaborForm = ({
  loteId,
  laborInicial,
  onSuccess,
  onCancel,
  cortesDisponibles,
  valoresIniciales,
}: LaborFormProps) => {
  const form = useLaborForm({ loteId, laborInicial, onSuccess, cortesDisponibles, valoresIniciales });

  const tiposDisponibles = form.categoria ? CATEGORIAS_TIPOS[form.categoria] || [] : [];
  // Las máquinas de enfardado solo aplican a la categoría Enfardado
  const maquinasDisponibles = form.esEnfardado && form.tipo ? MAQUINAS_POR_TIPO[form.tipo] || [] : [];

  return (
    <>
      <form onSubmit={form.handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Categoría *</Label>
              <select
                value={form.categoria}
                onChange={(e) => {
                  form.setCategoria(e.target.value);
                  form.setTipo('');
                  form.setTipoMaquina('');
                  form.setClasificacionMaquina('');
                }}
                disabled={form.esEdicion}
                title={form.esEdicion ? 'La categoría no se cambia al editar: creá una nueva labor' : undefined}
                className={`${SELECT_LABOR_CLASS} mt-1 disabled:bg-gray-100 dark:disabled:bg-gray-800/60 disabled:cursor-not-allowed`}
              >
                <option value="">Seleccionar</option>
                {Object.keys(CATEGORIAS_TIPOS).map((cat) => (
                  <option key={cat} value={cat}>{etiquetaCategoria(cat)}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Tipo *</Label>
              <select
                value={form.tipo}
                onChange={(e) => {
                  form.setTipo(e.target.value);
                  form.setTipoMaquina('');
                  form.setClasificacionMaquina('');
                }}
                disabled={!form.categoria}
                className={`${SELECT_LABOR_CLASS} mt-1 disabled:bg-gray-100`}
              >
                <option value="">{form.categoria ? 'Seleccionar' : 'Elegí categoría'}</option>
                {tiposDisponibles.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {form.esEdicion && (
            <p className="text-xs text-gray-500 dark:text-gray-400 -mt-2">
              La categoría no se puede cambiar al editar. Para cargar el enrollado de este corte, creá una nueva labor.
            </p>
          )}

          <div>
            <Label>Fecha *</Label>
            <Input type="date" value={form.fecha} onChange={(e) => form.setFecha(e.target.value)} className="mt-1" />
          </div>
        </div>

        {/* 🆕 Corte: acondicionador (afecta la estimación de secado del motor) */}
        {form.esCorte && (
          <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-800 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.acondicionador}
              onChange={(e) => form.setAcondicionador(e.target.checked)}
              className="h-4 w-4 accent-[#0f7a50]"
            />
            Se usó acondicionador (seca más rápido)
          </label>
        )}

        <SeccionEnfardado
          maquinasDisponibles={maquinasDisponibles}
          esEnfardado={form.esEnfardado}
          tipo={form.tipo}
          tipoMaquina={form.tipoMaquina}
          setTipoMaquina={form.setTipoMaquina}
          clasificacionMaquina={form.clasificacionMaquina}
          setClasificacionMaquina={form.setClasificacionMaquina}
          marcaModelo={form.marcaModelo}
          setMarcaModelo={form.setMarcaModelo}
          cantidadTotal={form.cantidadTotal}
          setCantidadTotal={form.setCantidadTotal}
          calidadExcelente={form.calidadExcelente}
          setCalidadExcelente={form.setCalidadExcelente}
          calidadMedia={form.calidadMedia}
          setCalidadMedia={form.setCalidadMedia}
          pesoRollo={form.pesoRollo}
          setPesoRollo={form.setPesoRollo}
          humedadRollo={form.humedadRollo}
          setHumedadRollo={form.setHumedadRollo}
          origenDatos={form.origenDatos}
          setOrigenDatos={form.setOrigenDatos}
          referenciaMaquina={form.referenciaMaquina}
          setReferenciaMaquina={form.setReferenciaMaquina}
          corteId={form.corteId}
          setCorteId={form.setCorteId}
          cortesOrdenados={form.cortesOrdenados}
          pesoTotalCalculado={form.pesoTotalCalculado}
        />

        <SeccionInsumos
          mostrarInsumo={form.categoria === 'Fumigación'}
          mostrarSemilla={form.categoria === 'Siembra'}
          producto={form.producto}
          setProducto={form.setProducto}
          dosis={form.dosis}
          setDosis={form.setDosis}
          unidad={form.unidad}
          setUnidad={form.setUnidad}
          plaga={form.plaga}
          setPlaga={form.setPlaga}
          semilla={form.semilla}
          setSemilla={form.setSemilla}
          grupoLatencia={form.grupoLatencia}
          setGrupoLatencia={form.setGrupoLatencia}
          recetaInputRef={form.recetaInputRef}
          recetaUrl={form.recetaUrl}
          subiendo={form.subiendo}
          onRecetaChange={form.handleRecetaChange}
          onVerArchivo={form.setArchivoAbierto}
        />

        <div className="space-y-4">
          <p className="font-semibold text-sm text-gray-700 dark:text-gray-300">Ejecución</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Operador</Label>
              <Input
                value={form.operador}
                onChange={(e) => form.setOperador(e.target.value)}
                onBlur={(e) => form.setOperador(capitalizarPrimera(e.target.value))}
                placeholder="Ej: Juan Pérez"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Maquinaria (opcional)</Label>
              <Input
                value={form.maquinaria}
                onChange={(e) => form.setMaquinaria(e.target.value)}
                onBlur={(e) => form.setMaquinaria(capitalizarPrimera(e.target.value))}
                placeholder={form.esCorte ? 'Ej: Segadora Pauny' : 'Ej: Pulverizadora Jacto'}
                className="mt-1"
              />
            </div>
          </div>
        </div>

        <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-900/50 dark:border-gray-800">
          <button
            type="button"
            onClick={() => form.setMostrarAvanzado(!form.mostrarAvanzado)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 w-full text-left"
          >
            <Settings2 className="h-4 w-4" />
            Opciones Avanzadas (Observaciones y Otros archivos)
          </button>

          {form.mostrarAvanzado && (
            <div className="mt-4 space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800">
              <div>
                <Label>Observaciones</Label>
                <Textarea
                  value={form.observaciones}
                  onChange={(e) => form.setObservaciones(e.target.value)}
                  onBlur={(e) => form.setObservaciones(capitalizarPrimera(e.target.value))}
                  placeholder="Ej: Viento leve del norte..."
                  rows={2}
                  className="mt-1"
                />
              </div>

              <div className="space-y-2">
                <Label>Otros archivos (opcional)</Label>
                <input
                  ref={form.archivoInputRef}
                  type="file"
                  accept="image/*,application/pdf"
                  multiple
                  className="hidden"
                  onChange={form.handleArchivoChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => form.archivoInputRef.current?.click()}
                  disabled={form.subiendo}
                >
                  <FileText className="mr-2 h-4 w-4" /> Adjuntar archivo genérico
                </Button>

                {form.adjuntosUrls.length > 0 && (
                  <div className="space-y-1">
                    {form.adjuntosUrls.map((url, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm bg-white dark:bg-gray-800 p-2 rounded border dark:border-gray-700">
                        <FileText className="h-4 w-4 text-gray-500" />
                        <button type="button" onClick={() => form.setArchivoAbierto(url)} className="flex-1 truncate text-left text-blue-600 underline">
                          Archivo {i + 1}
                        </button>
                        <button type="button" onClick={() => form.setArchivoAbierto(url)} className="text-gray-500 hover:text-gray-700">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => form.eliminarAdjunto(i)} className="text-red-500 hover:text-red-700">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t dark:border-gray-800">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.cargando || form.subiendo} className="bg-[#0f7a50] hover:bg-[#064e3b] text-white">
            {form.cargando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {form.esEdicion ? 'Actualizar' : 'Guardar labor'}
          </Button>
        </div>
      </form>

      <Dialog open={!!form.archivoAbierto} onOpenChange={() => form.setArchivoAbierto(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Vista previa</DialogTitle>
          </DialogHeader>
          {form.archivoAbierto && (
            <div className="flex items-center justify-center">
              {esPdf(form.archivoAbierto) ? (
                <iframe src={form.archivoAbierto} className="w-full h-[70vh] rounded" title="PDF" />
              ) : (
                <img src={form.archivoAbierto} alt="Adjunto" className="max-w-full max-h-[70vh] object-contain rounded" />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default LaborForm;
