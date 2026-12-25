import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { LoteSimple } from '../../types/Labor';

interface FiltrosLaboresCardProps {
  lotes: LoteSimple[];
  loteSeleccionadoId: number | null;
  filtroDesde: string;
  filtroHasta: string;
  onSelectLote: (id: number) => void;
  onChangeDesde: (fecha: string) => void;
  onChangeHasta: (fecha: string) => void;
}

export const FiltrosLaboresCard: React.FC<FiltrosLaboresCardProps> = ({
  lotes,
  loteSeleccionadoId,
  filtroDesde,
  filtroHasta,
  onSelectLote,
  onChangeDesde,
  onChangeHasta,
}) => {
  return (
    <Card className="mb-6 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs text-gray-500 dark:text-gray-400">Lote</Label>
            <Select
              value={loteSeleccionadoId ? String(loteSeleccionadoId) : ''}
              onValueChange={(v) => onSelectLote(Number(v))}
            >
              <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700">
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
          </div>

          <div>
            <Label className="text-xs text-gray-500 dark:text-gray-400">Desde</Label>
            <Input
              type="date"
              value={filtroDesde}
              onChange={(e) => onChangeDesde(e.target.value)}
              className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700"
            />
          </div>

          <div>
            <Label className="text-xs text-gray-500 dark:text-gray-400">Hasta</Label>
            <Input
              type="date"
              value={filtroHasta}
              onChange={(e) => onChangeHasta(e.target.value)}
              className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
