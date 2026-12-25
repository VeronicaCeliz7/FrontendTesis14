import React from 'react';
import GraficoNDVI from '../common/GraficoNDVI';
import { BaseModal } from '../common/BaseModal';

interface ModalGraficoLoteProps {
  lote: any | null;
  onClose: () => void;
}

export const ModalGraficoLote: React.FC<ModalGraficoLoteProps> = ({ lote, onClose }) => {
  if (!lote) return null;

  return (
    <BaseModal
      isOpen={!!lote}
      title="📊 Gráfico NDVI"
      subtitle={`Lote: ${lote.nombre || 'Sin nombre'}`}
      maxWidthClass="max-w-4xl"
      onClose={onClose}
    >
      <GraficoNDVI loteId={lote.id} loteNombre={lote.nombre} />
    </BaseModal>
  );
};

