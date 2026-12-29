import { useState, useRef, useMemo, useEffect } from 'react';
import { crearLabor, actualizarLabor, CrearLaborData } from '../services/labores.service';
import { subirArchivoCloudinary } from '../services/cloudinary.service';
import { useAuth } from './useAuth';
import { Labor } from '../types/Labor';
import { numToString } from '../constants/labores.constants';
import toast from 'react-hot-toast';

export type OrigenDatos = 'manual' | 'monitor';

interface ValoresIniciales {
  categoria?: string;
  tipo?: string;
  corteId?: number | null;
}

interface UseLaborFormParams {
  loteId: number;
  laborInicial?: Labor | null;
  onSuccess: () => void;
  /** Labores de categoría Corte del lote, para enganchar el enfardado. Opcional. */
  cortesDisponibles?: Labor[];
  /** Para abrir el formulario ya armado, por ejemplo desde "Cargar enrollado". */
  valoresIniciales?: ValoresIniciales;
}

const aIsoFecha = (f?: string | null) => (f ? String(f).slice(0, 10) : '');

export const useLaborForm = ({
  loteId,
  laborInicial,
  onSuccess,
  cortesDisponibles = [],
  valoresIniciales,
}: UseLaborFormParams) => {
  const { token } = useAuth();
  const esEdicion = !!laborInicial;
  const meta: Record<string, any> = (laborInicial?.metadata as any) || {};

  const archivoInputRef = useRef<HTMLInputElement>(null);
  const recetaInputRef = useRef<HTMLInputElement>(null);

  const [categoria, setCategoria] = useState(
    laborInicial?.categoria || valoresIniciales?.categoria || ''
  );
  const [tipo, setTipo] = useState(laborInicial?.tipo || valoresIniciales?.tipo || '');
  const [fecha, setFecha] = useState(
    laborInicial?.fecha
      ? laborInicial.fecha.split('T')[0]
      : new Date().toLocaleDateString('en-CA') // YYYY-MM-DD en hora local
  );

  const [producto, setProducto] = useState(laborInicial?.producto || '');
  const [dosis, setDosis] = useState(numToString(laborInicial?.dosis));
  const [unidad, setUnidad] = useState(meta.unidad || 'L/ha');
  const [plaga, setPlaga] = useState(laborInicial?.plaga || '');
  const [semilla, setSemilla] = useState(laborInicial?.semilla || '');
  const [grupoLatencia, setGrupoLatencia] = useState<string>(meta.grupo_latencia || '');

  const [operador, setOperador] = useState(meta.operador || '');
  const [maquinaria, setMaquinaria] = useState(meta.maquinaria || '');

  const [tipoMaquina, setTipoMaquina] = useState(meta.tipo_maquina || '');
  const [clasificacionMaquina, setClasificacionMaquina] = useState(meta.clasificacion || '');
  const [marcaModelo, setMarcaModelo] = useState(meta.marca_modelo || '');
  const [cantidadTotal, setCantidadTotal] = useState(
    numToString(meta.cantidad_rollos ?? meta.cantidad_total)
  );
  const [calidadExcelente, setCalidadExcelente] = useState(numToString(meta.calidad?.excelente));
  const [calidadMedia, setCalidadMedia] = useState(numToString(meta.calidad?.media));

  // 🆕 Producción del enfardado (pensado para importar después desde el monitor de la máquina)
  const [pesoRollo, setPesoRollo] = useState(numToString(meta.peso_rollo));
  const [humedadRollo, setHumedadRollo] = useState(numToString(meta.humedad_rollo));
  const [origenDatos, setOrigenDatos] = useState<OrigenDatos>(meta.origen_datos || 'manual');
  const [referenciaMaquina, setReferenciaMaquina] = useState(meta.referencia_maquina || '');
  const [corteId, setCorteId] = useState<string>(
    numToString(meta.corte_id ?? valoresIniciales?.corteId ?? null)
  );

  // 🆕 Corte: ¿se usó acondicionador? (lo usa el motor para estimar el secado)
  const [acondicionador, setAcondicionador] = useState<boolean>(
    meta.acondicionador ?? (laborInicial?.tipo || '').toLowerCase().includes('acondicionadora')
  );

  const [mostrarAvanzado, setMostrarAvanzado] = useState(false);
  const [observaciones, setObservaciones] = useState(laborInicial?.observaciones || '');
  const [adjuntosUrls, setAdjuntosUrls] = useState<string[]>(meta.fotos || []);
  const [recetaUrl, setRecetaUrl] = useState<string | null>(meta.receta_url || null);

  const [subiendo, setSubiendo] = useState(false);
  const [archivoAbierto, setArchivoAbierto] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  // Antes se decidía por tipo, y "Rollo" de Labranza (el rolo) también activaba la producción
  const esEnfardado = categoria === 'Enfardado';
  const esCorte = categoria === 'Corte';

  // Cortes anteriores o del mismo día que la labor, del más nuevo al más viejo
  const cortesOrdenados = useMemo(
    () =>
      cortesDisponibles
        .filter((c) => String(c.categoria) === 'Corte' && c.lote_id === loteId)
        .filter((c) => !fecha || aIsoFecha(c.fecha) <= fecha)
        .sort((a, b) => aIsoFecha(b.fecha).localeCompare(aIsoFecha(a.fecha))),
    [cortesDisponibles, loteId, fecha]
  );

  // Si es un enfardado nuevo y no se eligió corte, propone el último
  useEffect(() => {
    if (esEnfardado && !esEdicion && !corteId && cortesOrdenados.length > 0) {
      setCorteId(String(cortesOrdenados[0].id));
    }
  }, [esEnfardado, esEdicion, corteId, cortesOrdenados]);

  // Si se elige "Corte con cortadora acondicionadora", marca el acondicionador
  useEffect(() => {
    if (esCorte && tipo.toLowerCase().includes('acondicionadora')) setAcondicionador(true);
  }, [esCorte, tipo]);

  const pesoTotalCalculado = useMemo(() => {
    const n = parseInt(cantidadTotal);
    const p = parseFloat(pesoRollo);
    return Number.isFinite(n) && Number.isFinite(p) ? Math.round(n * p) : null;
  }, [cantidadTotal, pesoRollo]);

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

  const validarEnfardado = (): boolean => {
    if (!esEnfardado) return true;
    const total = parseInt(cantidadTotal) || 0;
    const suma = (parseInt(calidadExcelente) || 0) + (parseInt(calidadMedia) || 0);
    if (suma > 0 && suma !== total) {
      toast.error(`La suma de calidades (${suma}) no coincide con el total (${total})`);
      return false;
    }
    const h = parseFloat(humedadRollo);
    if (humedadRollo && (!Number.isFinite(h) || h < 0 || h > 100)) {
      toast.error('La humedad tiene que estar entre 0 y 100 %');
      return false;
    }
    const p = parseFloat(pesoRollo);
    if (pesoRollo && (!Number.isFinite(p) || p <= 0)) {
      toast.error('El peso por rollo tiene que ser mayor a 0');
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
    if (!validarEnfardado()) return;

    setCargando(true);
    try {
      const metadataExtra: Record<string, any> = {};
      if (tipoMaquina) metadataExtra.tipo_maquina = tipoMaquina;
      if (clasificacionMaquina) metadataExtra.clasificacion = clasificacionMaquina;
      if (marcaModelo) metadataExtra.marca_modelo = marcaModelo;
      if (grupoLatencia) metadataExtra.grupo_latencia = grupoLatencia;

      if (esCorte) {
        metadataExtra.acondicionador = acondicionador;
      }

      if (esEnfardado) {
        if (cantidadTotal) {
          const cantidad = parseInt(cantidadTotal);
          metadataExtra.cantidad_total = cantidad; // se mantiene por compatibilidad
          metadataExtra.cantidad_rollos = cantidad;
          const calidad: Record<string, number> = {};
          if (calidadExcelente) calidad.excelente = parseInt(calidadExcelente);
          if (calidadMedia) calidad.media = parseInt(calidadMedia);
          if (Object.keys(calidad).length > 0) metadataExtra.calidad = calidad;
        }
        if (pesoRollo) metadataExtra.peso_rollo = parseFloat(pesoRollo);
        if (pesoTotalCalculado !== null) metadataExtra.peso_total = pesoTotalCalculado;
        if (humedadRollo) metadataExtra.humedad_rollo = parseFloat(humedadRollo);
        if (corteId) metadataExtra.corte_id = parseInt(corteId);
        metadataExtra.origen_datos = origenDatos;
        if (referenciaMaquina) metadataExtra.referencia_maquina = referenciaMaquina.trim();
      }

      const data: CrearLaborData = {
        lote_id: loteId,
        categoria,
        tipo,
        fecha,
        // En cortes y enfardados no hay insumo ni unidad de dosis
        producto: esCorte || esEnfardado ? undefined : producto || undefined,
        dosis: esCorte || esEnfardado ? undefined : dosis ? parseFloat(dosis) : undefined,
        unidad: esCorte || esEnfardado ? undefined : unidad || undefined,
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
    pesoRollo,
    setPesoRollo,
    humedadRollo,
    setHumedadRollo,
    origenDatos,
    setOrigenDatos,
    referenciaMaquina,
    setReferenciaMaquina,
    corteId,
    setCorteId,
    cortesOrdenados,
    pesoTotalCalculado,
    acondicionador,
    setAcondicionador,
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
    esCorte,
    handleArchivoChange,
    handleRecetaChange,
    eliminarAdjunto,
    handleSubmit,
  };
};
