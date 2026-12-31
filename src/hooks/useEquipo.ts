// src/hooks/useEquipo.ts
// Responsabilidad única: cargar el equipo y hacer sus acciones (invitar, cancelar, cambiar rol, activar).
// Muestra los avisos y recarga la lista después de cada cambio. No dibuja nada.
import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  obtenerEquipo,
  invitarMiembro,
  cancelarInvitacion,
  actualizarMiembro,
} from '../services/equipo.service';
import { Equipo } from '../types/Equipo';
import { RolEmpresa } from '../context/AuthContext';
import { useMountedRef } from './useMountedRef';

const mensajeDeError = (error: any, porDefecto: string) =>
  error?.response?.data?.error || porDefecto;

export const useEquipo = (habilitado: boolean) => {
  const [equipo, setEquipo] = useState<Equipo>({ miembros: [], invitaciones: [] });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const mountedRef = useMountedRef();

  const recargar = useCallback(async () => {
    if (!habilitado) {
      setCargando(false);
      return;
    }
    setCargando(true);
    try {
      const data = await obtenerEquipo();
      if (mountedRef.current) setEquipo(data);
    } catch (error: any) {
      toast.error(mensajeDeError(error, 'No se pudo cargar el equipo'));
    } finally {
      if (mountedRef.current) setCargando(false);
    }
  }, [habilitado, mountedRef]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  // Corre una acción, muestra el aviso y recarga. Devuelve true si salió bien.
  const ejecutar = async (accion: () => Promise<string>, error: string): Promise<boolean> => {
    setGuardando(true);
    try {
      const mensaje = await accion();
      toast.success(mensaje);
      await recargar();
      return true;
    } catch (e: any) {
      toast.error(mensajeDeError(e, error));
      return false;
    } finally {
      if (mountedRef.current) setGuardando(false);
    }
  };

  const invitar = (email: string, rol: RolEmpresa) =>
    ejecutar(async () => {
      const { tipo } = await invitarMiembro(email, rol);
      return tipo === 'agregado'
        ? 'Ya tenía cuenta: quedó sumado al equipo'
        : 'Invitación creada: entra al equipo cuando se registre con ese mail';
    }, 'No se pudo invitar');

  const cancelar = (invitacionId: number) =>
    ejecutar(async () => {
      await cancelarInvitacion(invitacionId);
      return 'Invitación cancelada';
    }, 'No se pudo cancelar la invitación');

  const cambiarRol = (usuarioId: number, rol: RolEmpresa) =>
    ejecutar(async () => {
      await actualizarMiembro(usuarioId, { rol });
      return 'Rol actualizado';
    }, 'No se pudo cambiar el rol');

  const cambiarActivo = (usuarioId: number, activo: boolean) =>
    ejecutar(async () => {
      await actualizarMiembro(usuarioId, { activo });
      return activo ? 'Miembro reactivado' : 'Miembro desactivado';
    }, 'No se pudo actualizar el miembro');

  return { equipo, cargando, guardando, recargar, invitar, cancelar, cambiarRol, cambiarActivo };
};

