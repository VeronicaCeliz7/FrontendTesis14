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

export const MAQUINAS_POR_TIPO: Record<string, string[]> = {
  Rollo: ['Rotorenfardadora'],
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
