import React from 'react';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { CLASIFICACIONES_CUTTER, SELECT_LABOR_CLASS, unidadProduccion } from '../../../constants/labores.constants';
import { Labor } from '../../../types/Labor';
import type { OrigenDatos } from '../../../hooks/useLaborForm';

interface SeccionEnfardadoProps {
  maquinasDisponibles: string[];
  esEnfardado: boolean;
  /** Rollo, Fardo o Megafardo: define cómo se nombran las unidades */
  tipo?: string;
  tipoMaquina: string;
  setTipoMaquina: (val: string) => void;
  clasificacionMaquina: string;
  setClasificacionMaquina: (val: string) => void;
  marcaModelo: string;
  setMarcaModelo: (val: string) => void;
  cantidadTotal: string;
  setCantidadTotal: (val: string) => void;
  calidadExcelente: string;
  setCalidadExcelente: (val: string) => void;
  calidadMedia: string;
  setCalidadMedia: (val: string) => void;
  // 🆕 Producción y vínculo con el corte
  pesoRollo: string;
  setPesoRollo: (val: string) => void;
  humedadRollo: string;
  setHumedadRollo: (val: string) => void;
  origenDatos: OrigenDatos;
  setOrigenDatos: (val: OrigenDatos) => void;
  referenciaMaquina: string;
  setReferenciaMaquina: (val: string) => void;
  corteId: string;
  setCorteId: (val: string) => void;
  cortesOrdenados: Labor[];
  pesoTotalCalculado: number | null;
}

const fmtFecha = (f: string) => {
  const [a, m, d] = String(f).slice(0, 10).split('-');
  return a && m && d ? `${d}/${m}/${a}` : f;
};

export const SeccionEnfardado: React.FC<SeccionEnfardadoProps> = ({
  maquinasDisponibles,
  esEnfardado,
  tipo,
  tipoMaquina,
  setTipoMaquina,
  clasificacionMaquina,
  setClasificacionMaquina,
  marcaModelo,
  setMarcaModelo,
  cantidadTotal,
  setCantidadTotal,
  calidadExcelente,
  setCalidadExcelente,
  calidadMedia,
  setCalidadMedia,
  pesoRollo,
  setPesoRollo,
  humedadRollo,
  setHumedadRollo,
  origenDatos,
  setOrigenDatos,
  referenciaMaquina,
  setReferenciaMaquina,
  corteId,
  setCorteId,
  cortesOrdenados,
  pesoTotalCalculado,
}) => {
  const unidad = unidadProduccion(tipo);
  return (
    <>
      {esEnfardado && (
        <div className="space-y-2 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border-l-4 border-green-600">
          <p className="font-semibold text-sm text-green-800 dark:text-green-300">Corte que se {unidad.verbo}</p>
          {cortesOrdenados.length > 0 ? (
            <select
              value={corteId}
              onChange={(e) => setCorteId(e.target.value)}
              className={SELECT_LABOR_CLASS}
            >
              <option value="">Sin vincular</option>
              {cortesOrdenados.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {fmtFecha(c.fecha)} · {c.tipo}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {corteId
                ? 'Vinculado al corte elegido desde el detalle.'
                : 'No hay cortes disponibles para vincular antes de esta fecha.'}
            </p>
          )}
        </div>
      )}

      {maquinasDisponibles.length > 0 && (
        <div className="space-y-4 p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border-l-4 border-yellow-500">
          <p className="font-semibold text-sm text-yellow-800 dark:text-yellow-300">Máquina</p>
          <div>
            <Label>Tipo de máquina</Label>
            <select
              value={tipoMaquina}
              onChange={(e) => setTipoMaquina(e.target.value)}
              className={`${SELECT_LABOR_CLASS} mt-1`}
            >
              <option value="">Seleccionar</option>
              {maquinasDisponibles.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {tipoMaquina && (
            <div>
              <Label>Clasificación</Label>
              <select
                value={clasificacionMaquina}
                onChange={(e) => setClasificacionMaquina(e.target.value)}
                className={`${SELECT_LABOR_CLASS} mt-1`}
              >
                <option value="">Seleccionar</option>
                {CLASIFICACIONES_CUTTER.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <Label>Marca / modelo (opcional)</Label>
            <Input
              value={marcaModelo}
              onChange={(e) => setMarcaModelo(e.target.value)}
              placeholder="Ej: New Holland"
              className="mt-1"
            />
          </div>
        </div>
      )}

      {esEnfardado && (
        <div className="space-y-4 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border-l-4 border-amber-500">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-sm text-amber-800 dark:text-amber-300">Producción</p>
            <div className="flex rounded-md border border-amber-300 dark:border-amber-800 overflow-hidden text-xs">
              {(['manual', 'monitor'] as OrigenDatos[]).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOrigenDatos(o)}
                  className={`px-3 py-1 ${
                    origenDatos === o
                      ? 'bg-amber-600 text-white'
                      : 'bg-white dark:bg-gray-900 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {o === 'manual' ? 'Estimado / contado' : 'Leído del monitor'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Cantidad de {unidad.plural}</Label>
              <Input
                type="number"
                min="0"
                value={cantidadTotal}
                onChange={(e) => setCantidadTotal(e.target.value)}
                placeholder="Ej: 45"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Peso promedio (kg)</Label>
              <Input
                type="number"
                min="0"
                step="0.1"
                value={pesoRollo}
                onChange={(e) => setPesoRollo(e.target.value)}
                placeholder="Ej: 450"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Humedad (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={humedadRollo}
                onChange={(e) => setHumedadRollo(e.target.value)}
                placeholder="Ej: 16"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Total estimado</Label>
              <p className="mt-2 text-sm text-gray-900 dark:text-gray-200">
                {pesoTotalCalculado !== null
                  ? `${pesoTotalCalculado.toLocaleString('es-AR')} kg`
                  : '—'}
              </p>
            </div>
          </div>

          <p className="text-xs text-gray-600 dark:text-gray-400 -mt-2">
            {origenDatos === 'manual'
              ? 'Datos contados o estimados a ojo en el campo.'
              : 'Datos copiados del monitor de la máquina: suelen ser más precisos (humedad y peso medidos).'}
          </p>

          {origenDatos === 'monitor' && (
            <div>
              <Label>Referencia del trabajo en la máquina (opcional)</Label>
              <Input
                value={referenciaMaquina}
                onChange={(e) => setReferenciaMaquina(e.target.value)}
                placeholder="Ej: número de trabajo o nombre del archivo"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Sirve para no cargar dos veces el mismo trabajo cuando se importe desde la máquina.
              </p>
            </div>
          )}

          {cantidadTotal && (
            <div className="space-y-2">
              <Label className="text-xs text-gray-600 dark:text-gray-400">Detalle por calidad (opcional)</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Excelente</Label>
                  <Input
                    type="number"
                    min="0"
                    value={calidadExcelente}
                    onChange={(e) => setCalidadExcelente(e.target.value)}
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Media</Label>
                  <Input
                    type="number"
                    min="0"
                    value={calidadMedia}
                    onChange={(e) => setCalidadMedia(e.target.value)}
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Total: {parseInt(cantidadTotal) || 0} | Suma:{' '}
                {(parseInt(calidadExcelente) || 0) + (parseInt(calidadMedia) || 0)}
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
};
