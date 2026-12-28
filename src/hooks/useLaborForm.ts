import { useState, useRef } from 'react';
import { crearLabor, actualizarLabor, CrearLaborData } from '../services/labores.service';
import { subirArchivoCloudinary } from '../services/cloudinary.service';
import { useAuth } from './useAuth';
import { Labor } from '../types/Labor';
import { numToString } from '../constants/labores.constants';
import toast from 'react-hot-toast';

interface UseLaborFormParams {
  loteId: number;
  laborInicial?: Labor | null;
  onSuccess: () => void;
}

export const useLaborForm = ({ loteId, laborInicial, onSuccess }: UseLaborFormParams) => {
  const { token } = useAuth();
  const esEdicion = !!laborInicial;

  const archivoInputRef = useRef<HTMLInputElement>(null);
  const recetaInputRef = useRef<HTMLInputElement>(null);

  const [categoria, setCategoria] = useState(laborInicial?.categoria || '');
  const [tipo, setTipo] = useState(laborInicial?.tipo || '');
  const [fecha, setFecha] = useState(
    laborInicial?.fecha
      ? laborInicial.fecha.split('T')[0]
      : new Date().toISOString().split('T')[0]
  );

  const [producto, setProducto] = useState(laborInicial?.producto || '');
  const [dosis, setDosis] = useState(numToString(laborInicial?.dosis));
  const [unidad, setUnidad] = useState(laborInicial?.metadata?.unidad || 'L/ha');
  const [plaga, setPlaga] = useState(laborInicial?.plaga || '');
  const [semilla, setSemilla] = useState(laborInicial?.semilla || '');
  const [grupoLatencia, setGrupoLatencia] = useState<string>(
    laborInicial?.metadata?.grupo_latencia || ''
  );

  const [operador, setOperador] = useState(laborInicial?.metadata?.operador || '');
  const [maquinaria, setMaquinaria] = useState(laborInicial?.metadata?.maquinaria || '');

  const [tipoMaquina, setTipoMaquina] = useState(laborInicial?.metadata?.tipo_maquina || '');
  const [clasificacionMaquina, setClasificacionMaquina] = useState(
    laborInicial?.metadata?.clasificacion || ''
  );
  const [marcaModelo, setMarcaModelo] = useState(laborInicial?.metadata?.marca_modelo || '');
  const [cantidadTotal, setCantidadTotal] = useState(
    numToString(laborInicial?.metadata?.cantidad_total)
  );
  const [calidadExcelente, setCalidadExcelente] = useState(
    numToString(laborInicial?.metadata?.calidad?.excelente)
  );
  const [calidadMedia, setCalidadMedia] = useState(
    numToString(laborInicial?.metadata?.calidad?.media)
  );

  const [mostrarAvanzado, setMostrarAvanzado] = useState(false);
  const [observaciones, setObservaciones] = useState(laborInicial?.observaciones || '');
  const [adjuntosUrls, setAdjuntosUrls] = useState<string[]>(
    laborInicial?.metadata?.fotos || []
  );
  const [recetaUrl, setRecetaUrl] = useState<string | null>(
    laborInicial?.metadata?.receta_url || null
  );

  const [subiendo, setSubiendo] = useState(false);
  const [archivoAbierto, setArchivoAbierto] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const esEnfardado = ['Rollo', 'Fardo', 'Megafardo'].includes(tipo);

  const handleArchivoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setSubiendo(true);
    const toastId = toast.loading('Subiendo archivo...');
    try {
      for (const file of files) {
        const url = await subirArchivoCloudinary(file);
        setAdjuntosUrls((prev) => [...prev, url]);
      }
      toast.success('Subido correctamente', { id: toastId });
    } catch {
      toast.error('Error al subir', { id: toastId });
    } finally {
      setSubiendo(false);
      if (archivoInputRef.current) archivoInputRef.current.value = '';
    }
  };

  const handleRecetaChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendo(true);
    const toastId = toast.loading('Subiendo receta...');
    try {
      const url = await subirArchivoCloudinary(file);
      setRecetaUrl(url);
      toast.success('Receta subida', { id: toastId });
    } catch {
      toast.error('Error al subir receta', { id: toastId });
    } finally {
      setSubiendo(false);
      if (recetaInputRef.current) recetaInputRef.current.value = '';
    }
  };

  const eliminarAdjunto = (index: number) => {
    setAdjuntosUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const validarCalidad = (): boolean => {
    if (!esEnfardado) return true;
    const total = parseInt(cantidadTotal) || 0;
    const suma = (parseInt(calidadExcelente) || 0) + (parseInt(calidadMedia) || 0);
    if (suma > 0 && suma !== total) {
      toast.error(`La suma de calidades (${suma}) no coincide con el total (${total})`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoria) return toast.error('Seleccioná una categoría');
    if (!tipo) return toast.error('Seleccioná un tipo de labor');
    if (!fecha) return toast.error('La fecha es obligatoria');
    if (cantidadTotal && parseInt(cantidadTotal) < 0) {
      return toast.error('La cantidad no puede ser negativa');
    }
    if (!validarCalidad()) return;

    setCargando(true);
    try {
      const metadataExtra: Record<string, any> = {};
      if (tipoMaquina) metadataExtra.tipo_maquina = tipoMaquina;
      if (clasificacionMaquina) metadataExtra.clasificacion = clasificacionMaquina;
      if (marcaModelo) metadataExtra.marca_modelo = marcaModelo;
      if (grupoLatencia) metadataExtra.grupo_latencia = grupoLatencia;

      if (esEnfardado && cantidadTotal) {
        metadataExtra.cantidad_total = parseInt(cantidadTotal);
        const calidad: Record<string, number> = {};
        if (calidadExcelente) calidad.excelente = parseInt(calidadExcelente);
        if (calidadMedia) calidad.media = parseInt(calidadMedia);
        if (Object.keys(calidad).length > 0) metadataExtra.calidad = calidad;
      }

      const data: CrearLaborData = {
        lote_id: loteId,
        categoria,
        tipo,
        fecha,
        producto: producto || undefined,
        dosis: dosis ? parseFloat(dosis) : undefined,
        unidad: unidad || undefined,
        plaga: plaga || undefined,
        semilla: semilla || undefined,
        operador: operador || undefined,
        maquinaria: maquinaria || tipoMaquina || undefined,
        observaciones: observaciones || undefined,
        receta_url: recetaUrl,
        fotos: adjuntosUrls.length > 0 ? adjuntosUrls : undefined,
        metadata_extra: Object.keys(metadataExtra).length > 0 ? metadataExtra : undefined,
      };

      if (esEdicion && laborInicial) {
        await actualizarLabor(laborInicial.id, { ...data, lote_id: loteId }, token!);
        toast.success('Labor actualizada');
      } else {
        await crearLabor(data, token!);
        toast.success('Labor registrada');
      }

      onSuccess();
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Error al guardar la labor');
    } finally {
      setCargando(false);
    }
  };

  return {
    esEdicion,
    archivoInputRef,
    recetaInputRef,
    categoria,
    setCategoria,
    tipo,
    setTipo,
    fecha,
    setFecha,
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
    operador,
    setOperador,
    maquinaria,
    setMaquinaria,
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
    mostrarAvanzado,
    setMostrarAvanzado,
    observaciones,
    setObservaciones,
    adjuntosUrls,
    recetaUrl,
    subiendo,
    archivoAbierto,
    setArchivoAbierto,
    cargando,
    esEnfardado,
    handleArchivoChange,
    handleRecetaChange,
    eliminarAdjunto,
    handleSubmit,
  };
};
