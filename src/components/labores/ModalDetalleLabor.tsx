import React from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Pencil, Trash2, PackagePlus } from 'lucide-react';
import { Labor, LoteSimple, colorCategoria, esPdf, fmtDecimal } from '../../types/Labor';
import { etiquetaCategoria, unidadProduccion } from '../../constants/labores.constants';

interface ModalDetalleLaborProps {
  lotes: LoteSimple[];
  labor: Labor | null;
  onClose: () => void;
  onEditar: (labor: Labor) => void;
  onEliminar: (labor: Labor) => void;
  onAbrirArchivo: (url: string) => void;
  /** Opcional: abre "Nueva labor" de Enfardado para este corte. Si no se pasa, usa onEditar. */
  onCargarProduccion?: (labor: Labor) => void;
  /** Opcional: enfardados del lote que tienen corte_id igual a este corte. */
  enfardadosVinculados?: Labor[];
}

// Campos de metadata que puede tener una labor de corte.
// Se leen de forma opcional para no romper el tipo Labor actual.
type MetaCorte = {
  operador?: string | null;
  maquinaria?: string | null;
  tipo_maquina?: string | null;
  clasificacion?: string | null;
  marca_modelo?: string | null;
  acondicionador?: boolean | null;
  hectareas?: number | string | null;
  horas?: number | string | null;
  costo?: number | string | null;
  unidad?: string | null;
  receta_url?: string | null;
  fotos?: string[];
  // Producción del corte (se carga al enrollar)
  cantidad_rollos?: number | null;
  peso_rollo?: number | null;
  peso_total?: number | null;
  humedad_rollo?: number | null;
  calidad_forraje?: string | null;
  fecha_enrollado?: string | null;
  // Datos del motor al momento del corte
  ndvi_al_corte?: number | null;
  semaforo_al_corte?: string | null;
  origen_datos?: 'manual' | 'monitor' | null;
  referencia_maquina?: string | null;
  corte_id?: number | null;
  // Formato anterior de producción
  cantidad_total?: number | string | null;
  calidad?: { excelente?: number | string; media?: number | string } | null;
};

const tieneValor = (v: unknown) => v !== null && v !== undefined && v !== '';

const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
    {children}
  </p>
);

export const ModalDetalleLabor: React.FC<ModalDetalleLaborProps> = ({
  lotes,
  labor,
  onClose,
  onEditar,
  onEliminar,
  onAbrirArchivo,
  onCargarProduccion,
  enfardadosVinculados = [],
}) => {
  if (!labor) return null;

  const meta: MetaCorte = (labor.metadata as MetaCorte) || {};
  const clima: Record<string, number | null | undefined> = (labor.clima as any) || {};
  const esCorte = String(labor.categoria || '').toLowerCase() === 'corte';
  const esEnfardado = String(labor.categoria || '').toLowerCase() === 'enfardado';

  // Resumen de los enfardados enganchados a este corte
  const resumenEnfardado = enfardadosVinculados.reduce(
    (acc, e) => {
      const m: MetaCorte = (e.metadata as MetaCorte) || {};
      const n = Number(m.cantidad_rollos ?? m.cantidad_total ?? 0) || 0;
      const kg = Number(m.peso_total ?? (m.peso_rollo ? n * Number(m.peso_rollo) : 0)) || 0;
      acc.rollos += n;
      acc.kg += kg;
      return acc;
    },
    { rollos: 0, kg: 0 }
  );

  const adjuntos = [
    ...(meta.receta_url ? [meta.receta_url] : []),
    ...(meta.fotos || []),
  ];

  const loteNombre =
    lotes.find((l) => l.id === labor.lote_id)?.nombre || labor.lote_nombre || 'Sin lote';

  // Fecha sin corrimiento de zona horaria (la fecha viene como YYYY-MM-DD)
  const fechaTexto = (() => {
    const iso = String(labor.fecha).slice(0, 10);
    const [a, m, d] = iso.split('-');
    return a && m && d ? `${d}/${m}/${a}` : new Date(labor.fecha).toLocaleDateString('es-AR');
  })();

  const maquina = meta.maquinaria || meta.tipo_maquina;
  const hayEjecucion =
    tieneValor(meta.operador) ||
    tieneValor(maquina) ||
    tieneValor(meta.hectareas) ||
    tieneValor(meta.horas) ||
    tieneValor(meta.costo);

  const hayProduccionNueva =
    tieneValor(meta.cantidad_rollos) || tieneValor(meta.peso_total) || tieneValor(meta.peso_rollo);
  const hayProduccionVieja = tieneValor(meta.cantidad_total);

  const hayClimaPrevio =
    tieneValor(clima.lluvia_ultimos_3_dias) || tieneValor(clima.temp_max_ultimos_3_dias);
  const hayPronostico = tieneValor(clima.lluvia_prox_48h) || tieneValor(clima.temp_max_prox_3d);

  // Peso total: si no está guardado, se calcula con rollos x peso por rollo
  const pesoTotal =
    meta.peso_total ??
    (tieneValor(meta.cantidad_rollos) && tieneValor(meta.peso_rollo)
      ? Number(meta.cantidad_rollos) * Number(meta.peso_rollo)
      : null);

  return (
    <Dialog open={!!labor} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-xl text-gray-900 dark:text-white">{labor.tipo}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
            <p>{fechaTexto}</p>
            <p>Lote: {loteNombre}</p>
          </div>

          <Badge className={colorCategoria(labor.categoria)}>{etiquetaCategoria(labor.categoria)}</Badge>

          {/* Ejecución: operador, máquina, superficie, horas y costo */}
          {hayEjecucion && (
            <div>
              <Titulo>Ejecución</Titulo>
              <div className="text-gray-900 dark:text-gray-200">
                {tieneValor(meta.operador) && <p>Operador: {meta.operador}</p>}
                {tieneValor(maquina) && (
                  <p>
                    Máquina: {maquina}
                    {esCorte && meta.acondicionador === true && ' · con acondicionador'}
                    {esCorte && meta.acondicionador === false && ' · sin acondicionador'}
                  </p>
                )}
                {tieneValor(meta.clasificacion) && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{meta.clasificacion}</p>
                )}
                {tieneValor(meta.marca_modelo) && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{meta.marca_modelo}</p>
                )}
                {tieneValor(meta.hectareas) && <p>Superficie: {meta.hectareas} ha</p>}
                {tieneValor(meta.horas) && <p>Horas: {meta.horas} hs</p>}
                {tieneValor(meta.costo) && <p>Costo: ${meta.costo}</p>}
              </div>
            </div>
          )}

          {/* Insumo (aplicaciones, siembra) — no se muestra en cortes */}
          {!esCorte && labor.producto && (
            <div>
              <Titulo>Insumo</Titulo>
              <p className="text-gray-900 dark:text-gray-200">
                {labor.producto}
                {tieneValor(labor.dosis) && ` - ${labor.dosis} ${meta.unidad || ''}`}
              </p>
              {labor.plaga && (
                <p className="text-xs text-gray-500 dark:text-gray-400">Plaga: {labor.plaga}</p>
              )}
              {labor.semilla && (
                <p className="text-xs text-gray-500 dark:text-gray-400">Variedad: {labor.semilla}</p>
              )}
            </div>
          )}

          {/* Clima: antes de la labor y pronóstico guardado al cargarla */}
          {(hayClimaPrevio || hayPronostico || esCorte) && (
            <div>
              <Titulo>{esCorte ? 'Clima y secado' : 'Clima'}</Titulo>
              <div className="text-xs space-y-0.5 text-gray-700 dark:text-gray-300">
                {tieneValor(clima.lluvia_ultimos_3_dias) && (
                  <p>Lluvia (3 días previos): {fmtDecimal(clima.lluvia_ultimos_3_dias as number)} mm</p>
                )}
                {tieneValor(clima.temp_max_ultimos_3_dias) && (
                  <p>Temp. máx. (3 días previos): {fmtDecimal(clima.temp_max_ultimos_3_dias as number)} °C</p>
                )}
                {tieneValor(clima.lluvia_prox_48h) && (
                  <p>Lluvia próximas 48 h: {fmtDecimal(clima.lluvia_prox_48h as number)} mm</p>
                )}
                {tieneValor(clima.temp_max_prox_3d) && (
                  <p>Temp. máx. próximos 3 días: {fmtDecimal(clima.temp_max_prox_3d as number)} °C</p>
                )}
                {!hayPronostico && esCorte && (
                  <p className="italic text-gray-500 dark:text-gray-400">
                    No se guardó el pronóstico de secado al cargar el corte.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Producción: en el enfardado se muestra el detalle */}
          {esEnfardado && (hayProduccionNueva || hayProduccionVieja) && (
            <div>
              <Titulo>
                Producción
                {meta.origen_datos === 'monitor' ? ' · del monitor' : meta.origen_datos === 'manual' ? ' · carga manual' : ''}
              </Titulo>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-gray-900 dark:text-gray-200">
                {tieneValor(meta.cantidad_rollos ?? meta.cantidad_total) && (
                  <p>
                    {meta.cantidad_rollos ?? meta.cantidad_total} {unidadProduccion(labor.tipo).plural}
                  </p>
                )}
                {tieneValor(meta.peso_rollo) && <p>Peso promedio: {meta.peso_rollo} kg</p>}
                {tieneValor(pesoTotal) && <p>Total: {fmtDecimal(Number(pesoTotal))} kg</p>}
                {tieneValor(meta.humedad_rollo) && <p>Humedad: {meta.humedad_rollo} %</p>}
              </div>
              {meta.calidad && (
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {meta.calidad.excelente ? <p>Excelente: {meta.calidad.excelente}</p> : null}
                  {meta.calidad.media ? <p>Media: {meta.calidad.media}</p> : null}
                </div>
              )}
              {tieneValor(meta.referencia_maquina) && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Trabajo en la máquina: {meta.referencia_maquina}
                </p>
              )}
            </div>
          )}

          {/* En el corte: lo que se enrolló de ese corte */}
          {esCorte && (
            <div>
              <Titulo>Enrollado</Titulo>
              {enfardadosVinculados.length > 0 ? (
                <div className="text-gray-900 dark:text-gray-200">
                  <p>
                    {resumenEnfardado.rollos} rollos/fardos
                    {resumenEnfardado.kg > 0 && ` · ${fmtDecimal(resumenEnfardado.kg)} kg`}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    En {enfardadosVinculados.length} labor{enfardadosVinculados.length > 1 ? 'es' : ''} de enfardado
                  </p>
                </div>
              ) : hayProduccionNueva || hayProduccionVieja ? (
                <p className="text-gray-900 dark:text-gray-200">
                  {meta.cantidad_rollos ?? meta.cantidad_total} rollos/fardos
                </p>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-md border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3">
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    Todavía no se cargó el enrollado de este corte.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => (onCargarProduccion ? onCargarProduccion(labor) : onEditar(labor))}
                    className="bg-green-700 hover:bg-green-800 text-white"
                  >
                    <PackagePlus className="mr-1 h-4 w-4" /> Cargar enrollado
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Lo que decía el motor el día del corte */}
          {esCorte && (tieneValor(meta.ndvi_al_corte) || tieneValor(meta.semaforo_al_corte)) && (
            <div>
              <Titulo>Motor al momento del corte</Titulo>
              <div className="text-xs text-gray-700 dark:text-gray-300 space-y-0.5">
                {tieneValor(meta.ndvi_al_corte) && (
                  <p>NDVI: {fmtDecimal(Number(meta.ndvi_al_corte))}</p>
                )}
                {tieneValor(meta.semaforo_al_corte) && <p>Semáforo: {meta.semaforo_al_corte}</p>}
              </div>
            </div>
          )}

          {adjuntos.length > 0 && (
            <div>
              <Titulo>Archivos ({adjuntos.length})</Titulo>
              <div className="space-y-2 mt-1">
                {adjuntos.map((url, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAbrirArchivo(url)}
                      className="text-blue-600 hover:underline text-sm dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Ver archivo {i + 1}
                    </button>
                    {!esPdf(url) && (
                      <img
                        src={url}
                        alt=""
                        className="w-12 h-12 object-cover rounded border dark:border-gray-700 cursor-pointer"
                        onClick={() => onAbrirArchivo(url)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {labor.observaciones && (
            <div>
              <Titulo>Observaciones</Titulo>
              <p className="italic text-gray-700 dark:text-gray-300">{labor.observaciones}</p>
            </div>
          )}

          <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => onEditar(labor)}
              className="flex-1 border-gray-200 dark:border-gray-800"
            >
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onEliminar(labor)}
              className="flex-1 text-red-600 hover:text-red-700 border-red-200 dark:border-red-900/50 dark:hover:bg-red-950/30 dark:text-red-400"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
