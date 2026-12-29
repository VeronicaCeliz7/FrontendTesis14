export const CATEGORIAS_TIPOS: Record<string, string[]> = {
  Siembra: ['Siembra', 'Resiembra', 'Preparación del suelo', 'Enmienda (cal, yeso)'],
  Riego: ['Riego', 'Fertirriego', 'Riego de auxilio'],
  Fumigación: [
    'Herbicida',
    'Fungicida',
    'Insecticida',
    'Fertilizante foliar',
    'Fertilizante granulado',
    'Bioestimulante',
    'Otro',
  ],
  Corte: ['Corte con segadora', 'Corte con hélice', 'Corte con cortadora acondicionadora'],
  Rastrillado: [
    'Rastrillado con rastrillo de 8 estrellas',
    'Rastrillado con rastrillo de 16 estrellas',
    'Rastrillado con otro',
  ],
  // El valor guardado sigue siendo "Enfardado" para no romper los datos existentes.
  // En pantalla se muestra con CATEGORIA_ETIQUETA.
  Enfardado: ['Rollo', 'Fardo', 'Megafardo'],
  Labranza: ['Arado', 'Doble acción', 'Rastra', 'Disco', 'Cincel', 'Rollo', 'Subsolado', 'Nivelación'],
  'Arreglos y mantenimiento': [
    'Alambrado',
    'Maquinaria',
    'Bebederos',
    'Caminos',
    'Molino / bomba',
    'Galpón / tinglado',
    'Otro',
  ],
  Otros: [
    'Recolección de rollos',
    'Análisis de suelo',
    'Asesoramiento',
    'Venta',
    'Compra',
    'Pesaje',
    'Observación',
    'Clima',
    'Otro',
  ],
};

// Nombre que se muestra en pantalla para cada categoría (si no está acá, se muestra tal cual)
export const CATEGORIA_ETIQUETA: Record<string, string> = {
  Enfardado: 'Enrollado / enfardado',
};

export const etiquetaCategoria = (categoria?: string | null): string =>
  categoria ? CATEGORIA_ETIQUETA[categoria] || categoria : '';

// Cómo se llama cada unidad producida según el tipo de enfardado
export const UNIDAD_PRODUCCION: Record<string, { singular: string; plural: string; verbo: string }> = {
  Rollo: { singular: 'rollo', plural: 'rollos', verbo: 'enrolla' },
  Fardo: { singular: 'fardo', plural: 'fardos', verbo: 'enfarda' },
  Megafardo: { singular: 'megafardo', plural: 'megafardos', verbo: 'enfarda' },
};

export const unidadProduccion = (tipo?: string | null) =>
  (tipo && UNIDAD_PRODUCCION[tipo]) || { singular: 'rollo/fardo', plural: 'rollos/fardos', verbo: 'enrolla' };

export const MAQUINAS_POR_TIPO: Record<string, string[]> = {
  Rollo: ['Rotoenfardadora'],
  Fardo: ['Enfardadora (fardos chicos)'],
  Megafardo: ['Megaenfardadora (fardos grandes)'],
};

export const CLASIFICACIONES_CUTTER = ['Sin cutter', 'Con cutter'];
export const UNIDADES_DOSIS = ['L/ha', 'kg/ha', 'g/ha', 'cc/ha', 'L', 'kg'];

export const SELECT_LABOR_CLASS =
  'w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0f7a50] focus:border-[#0f7a50] text-gray-900 dark:text-gray-100 transition-colors';

export const capitalizarPrimera = (valor: string): string => {
  if (!valor) return valor;
  return valor.charAt(0).toUpperCase() + valor.slice(1);
};

export const numToString = (n: number | undefined | null): string => {
  if (n === undefined || n === null) return '';
  return String(n);
};
