import React from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Camera } from 'lucide-react';
import { UNIDADES_DOSIS, SELECT_LABOR_CLASS } from '../../../constants/labores.constants';

interface SeccionInsumosProps {
  mostrarInsumo: boolean;
  mostrarSemilla: boolean;
  producto: string;
  setProducto: (val: string) => void;
  dosis: string;
  setDosis: (val: string) => void;
  unidad: string;
  setUnidad: (val: string) => void;
  plaga: string;
  setPlaga: (val: string) => void;
  semilla: string;
  setSemilla: (val: string) => void;
  grupoLatencia: string;
  setGrupoLatencia: (val: string) => void;
  recetaInputRef: React.RefObject<HTMLInputElement | null>;
  recetaUrl: string | null;
  subiendo: boolean;
  onRecetaChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onVerArchivo: (url: string) => void;
}

export const SeccionInsumos: React.FC<SeccionInsumosProps> = ({
  mostrarInsumo,
  mostrarSemilla,
  producto,
  setProducto,
  dosis,
  setDosis,
  unidad,
  setUnidad,
  plaga,
  setPlaga,
  semilla,
  setSemilla,
  grupoLatencia,
  setGrupoLatencia,
  recetaInputRef,
  recetaUrl,
  subiendo,
  onRecetaChange,
  onVerArchivo,
}) => {
  return (
    <>
      {mostrarInsumo && (
        <div className="space-y-4 p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border-l-4 border-red-500">
          <p className="font-semibold text-sm text-red-800 dark:text-red-300">Insumo y receta</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Producto</Label>
              <Input
                value={producto}
                onChange={(e) => setProducto(e.target.value)}
                placeholder="Ej: Glifosato 48%"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Dosis</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={dosis}
                onChange={(e) => setDosis(e.target.value)}
                placeholder="Ej: 2.0"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Unidad</Label>
              <select
                value={unidad}
                onChange={(e) => setUnidad(e.target.value)}
                className={`${SELECT_LABOR_CLASS} mt-1`}
              >
                {UNIDADES_DOSIS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <Label>Plaga objetivo</Label>
              <Input
                value={plaga}
                onChange={(e) => setPlaga(e.target.value)}
                placeholder="Ej: Pulgón, Arañuela"
                className="mt-1"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-red-200 dark:border-red-900/40">
            <Label className="mb-2 block">Receta de fumigación (Obligatoria)</Label>
            <input
              ref={recetaInputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={onRecetaChange}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full border-red-300 text-red-700 hover:bg-red-100"
              onClick={() => recetaInputRef.current?.click()}
              disabled={subiendo}
            >
              <Camera className="mr-2 h-4 w-4" /> {recetaUrl ? 'Cambiar receta' : 'Adjuntar receta'}
            </Button>
            {recetaUrl && (
              <div className="mt-2 text-sm text-green-600 flex items-center justify-between bg-white dark:bg-gray-900 p-2 rounded border">
                <span>Receta adjuntada</span>
                <button type="button" onClick={() => onVerArchivo(recetaUrl)} className="text-blue-600 underline">
                  Ver
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {mostrarSemilla && (
        <div className="space-y-4 p-4 bg-[#0f7a50]/5 dark:bg-[#0f7a50]/10 rounded-lg border-l-4 border-[#0f7a50]">
          <p className="font-semibold text-sm text-[#0f7a50] dark:text-[#34d399]">Semilla y Perfil Térmico</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Variedad / Cultivar</Label>
              <Input
                value={semilla}
                onChange={(e) => setSemilla(e.target.value)}
                placeholder="Ej: Monarca, WL 903, Costera"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Grupo de Latencia (GDD)</Label>
              <select
                value={grupoLatencia}
                onChange={(e) => setGrupoLatencia(e.target.value)}
                className={`${SELECT_LABOR_CLASS} mt-1`}
              >
                <option value="">Automático según variedad</option>
                <option value="GL 8-10">GL 8–10 (Sin latencia — 410 °Cd)</option>
                <option value="GL 6-7">GL 6–7 (Latencia intermedia — 460 °Cd)</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Define el requerimiento térmico (Grados Día base 5 °C) para estimar el inicio de botón floral.
          </p>
        </div>
      )}
    </>
  );
};
