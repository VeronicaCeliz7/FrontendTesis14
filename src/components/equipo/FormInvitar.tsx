// src/components/equipo/FormInvitar.tsx
// Solo el formulario para invitar: mail + rol. La acción la recibe por props.
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { UserPlus } from 'lucide-react';
import { ROLES_EQUIPO } from '../../types/Equipo';
import { RolEmpresa } from '../../context/AuthContext';

interface FormInvitarProps {
  onInvitar: (email: string, rol: RolEmpresa) => Promise<boolean>;
  deshabilitado?: boolean;
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FormInvitar: React.FC<FormInvitarProps> = ({ onInvitar, deshabilitado }) => {
  const [email, setEmail] = useState('');
  const [rol, setRol] = useState<RolEmpresa>('operario');
  const mailOk = EMAIL_VALIDO.test(email.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mailOk) return;
    const ok = await onInvitar(email.trim(), rol);
    if (ok) {
      setEmail('');
      setRol('operario');
    }
  };

  const campo =
    'h-10 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm text-gray-900 dark:text-white';

  return (
    <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2 text-gray-900 dark:text-white">
          <UserPlus className="h-5 w-5 text-gray-500 dark:text-gray-400" /> Invitar a alguien
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            placeholder="mail@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${campo} flex-1`}
          />
          <select value={rol} onChange={(e) => setRol(e.target.value as RolEmpresa)} className={campo}>
            {ROLES_EQUIPO.map((r) => (
              <option key={r.valor} value={r.valor}>
                {r.etiqueta}: {r.descripcion}
              </option>
            ))}
          </select>
          <Button type="submit" disabled={!mailOk || deshabilitado}>
            Invitar
          </Button>
        </form>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Si la persona ya tiene cuenta, se suma al equipo en el momento. Si no, entra cuando se registre con ese mail.
        </p>
      </CardContent>
    </Card>
  );
};
