// src/pages/EquipoPage.tsx
// Pantalla Equipo: solo arma las piezas. Los datos y acciones vienen de useEquipo.
// Solo el dueño la ve; a cualquier otro rol lo manda al inicio con un aviso (y el backend responde 403 igual).
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { usePermisos } from '../hooks/usePermisos';
import { useEquipo } from '../hooks/useEquipo';
import { FormInvitar } from '../components/equipo/FormInvitar';
import { TablaMiembros } from '../components/equipo/TablaMiembros';
import { InvitacionesPendientes } from '../components/equipo/InvitacionesPendientes';

const EquipoPage = () => {
  const { user, empresaActiva } = useAuth();
  const permisos = usePermisos();
  const { equipo, cargando, guardando, invitar, cancelar, cambiarRol, cambiarActivo } = useEquipo(
    permisos.equipo.gestionar
  );

  const navigate = useNavigate();

  // Si entra alguien que no es dueño (por ejemplo, escribiendo /equipo a mano): aviso y al inicio.
  useEffect(() => {
    if (!permisos.equipo.gestionar) {
      toast.error('Solo el dueño de la empresa puede ver el equipo', { id: 'equipo-sin-permiso' });
      navigate('/', { replace: true });
    }
  }, [permisos.equipo.gestionar, navigate]);

  if (!permisos.equipo.gestionar) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Equipo</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Quién trabaja en {empresaActiva?.nombre ?? 'la empresa'} y qué puede hacer cada uno.
        </p>
      </div>

      <FormInvitar onInvitar={invitar} deshabilitado={guardando} />

      {cargando ? (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">Cargando equipo...</div>
      ) : (
        <>
          <TablaMiembros
            miembros={equipo.miembros}
            usuarioActualId={user?.id ?? null}
            deshabilitado={guardando}
            onCambiarRol={cambiarRol}
            onCambiarActivo={cambiarActivo}
          />
          <InvitacionesPendientes
            invitaciones={equipo.invitaciones}
            deshabilitado={guardando}
            onCancelar={cancelar}
          />
        </>
      )}
    </div>
  );
};

export default EquipoPage;
