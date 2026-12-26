import React from 'react';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { CLASIFICACIONES_CUTTER, SELECT_LABOR_CLASS } from '../../../constants/labores.constants';

interface SeccionEnfardadoProps {
  maquinasDisponibles: string[];
  esEnfardado: boolean;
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
}

export const SeccionEnfardado: React.FC<SeccionEnfardadoProps> = ({
  maquinasDisponibles,
  esEnfardado,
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
}) => {
  return (
    <>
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
          <p className="font-semibold text-sm text-amber-800 dark:text-amber-300">Producción</p>
          <div>
            <Label>Cantidad total de rollos/fardos</Label>
            <Input
              type="number"
              min="0"
              value={cantidadTotal}
              onChange={(e) => setCantidadTotal(e.target.value)}
              placeholder="Ej: 45"
              className="mt-1"
            />
          </div>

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
