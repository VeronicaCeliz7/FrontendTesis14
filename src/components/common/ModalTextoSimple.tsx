import React from 'react';
import { BaseModal } from './BaseModal';

interface ModalTextoSimpleProps {
  isOpen: boolean;
  title: string;
  description: string;
  placeholder: string;
  value: string;
  submitLabel: string;
  isUpdating: boolean;
  onChange: (val: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const ModalTextoSimple: React.FC<ModalTextoSimpleProps> = ({
  isOpen,
  title,
  description,
  placeholder,
  value,
  submitLabel,
  isUpdating,
  onChange,
  onConfirm,
  onClose,
}) => {
  return (
    <BaseModal isOpen={isOpen} title={title} onClose={onClose}>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{description}</p>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onConfirm();
          }
        }}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0f7a50] bg-white dark:bg-gray-800 text-gray-900 dark:text-white mb-4"
      />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isUpdating || !value.trim()}
          className="px-4 py-2 bg-[#0f7a50] hover:bg-[#064e3b] disabled:bg-green-400 text-white rounded-md font-medium"
        >
          {isUpdating ? '⏳ Guardando...' : submitLabel}
        </button>
      </div>
    </BaseModal>
  );
};
