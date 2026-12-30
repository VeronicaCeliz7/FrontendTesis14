// src/hooks/useRegistrarVenta.ts
// Responsabilidad única: registrar una venta en el backend (permiso + envío + avisos).
// No sabe nada del formulario: recibe los datos ya armados.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { crearVenta, CrearVentaData } from '../services/ventas.service';
import { usePermisos } from './usePermisos';

export const useRegistrarVenta = () => {
    const permisos = usePermisos();
    const [guardando, setGuardando] = useState(false);

    const registrar = async (data: CrearVentaData): Promise<boolean> => {
        if (!permisos.ventas.cargar) {
            toast.error('Necesitás rol encargado o superior para registrar ventas');
            return false;
        }
        setGuardando(true);
        try {
            await crearVenta(data);
            toast.success('Venta registrada');
            return true;
        } catch (err: any) {
            console.error(err);
            toast.error(err?.response?.data?.error || 'Error al registrar la venta');
            return false;
        } finally {
            setGuardando(false);
        }
    };

    return { registrar, guardando, puedeRegistrar: permisos.ventas.cargar };
};
