import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { useDatosGraficoNDVI } from '../../hooks/useDatosGraficoNDVI';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface GraficoNDVIProps {
  loteId: number;
  loteNombre?: string;
}

const GraficoNDVI = ({ loteId, loteNombre }: GraficoNDVIProps) => {
  const {
    cargando,
    error,
    tieneDatosCrudos,
    puntos,
    ndviActual,
    fechaUltima,
    diasSinEscena,
    estado,
    cortesDetectados,
    promedio,
  } = useDatosGraficoNDVI(loteId);

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">Cargando mediciones...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!tieneDatosCrudos || puntos.length === 0) {
    return (
      <div className="flex justify-center items-center h-64 flex-col gap-2">
        <p className="text-gray-500">No hay mediciones NDVI para este lote</p>
      </div>
    );
  }

  const chartData = {
    labels: puntos.map((p) =>
      new Date(p.fecha).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        timeZone: 'America/Argentina/Buenos_Aires',
      })
    ),
    datasets: [
      {
        label: 'NDVI',
        data: puntos.map((p) => p.ndvi),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0,
        pointRadius: puntos.map((p) => (p.esCorteDetectado ? 8 : 3)),
        pointBackgroundColor: puntos.map((p) => (p.esCorteDetectado ? '#ef4444' : '#22c55e')),
        pointBorderColor: puntos.map((p) => (p.esCorteDetectado ? '#991b1b' : '#ffffff')),
        pointBorderWidth: puntos.map((p) => (p.esCorteDetectado ? 2 : 1)),
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { usePointStyle: true, padding: 20 } },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const punto = puntos[context.dataIndex];
            const fuente = punto?.fuente === 'gee_radar' ? 'Sentinel-1 Radar' : punto?.fuente || 'copernicus';
            let label = `NDVI: ${context.parsed.y.toFixed(3)} (${fuente})`;
            if (punto?.esCorteDetectado) label += ' ✂️ CORTE';
            return label;
          },
        },
      },
    },
    scales: {
      y: { min: 0, max: 1, ticks: { stepSize: 0.1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } },
    },
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">📊 Evolución NDVI</h3>
          {loteNombre && <p className="text-sm text-gray-500 dark:text-gray-400">Lote: {loteNombre}</p>}
        </div>
        <div className="text-right">
          <span className={`text-sm font-medium ${estado.color}`}>{estado.texto}</span>
          <p className="text-xs text-gray-400">
            Última medición:{' '}
            {fechaUltima
              ? new Date(fechaUltima).toLocaleDateString('es-AR', {
                  timeZone: 'America/Argentina/Buenos_Aires',
                })
              : 'Sin fecha'}
          </p>
          {diasSinEscena > 7 && (
  <p className="text-[11px] text-gray-500 dark:text-gray-400">
    ☁️ Nubosidad en últimas pasadas satelitales (próxima órbita cada 5 días)
  </p>
)}

          <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
            NDVI: {ndviActual.toFixed(3)}
          </p>
        </div>
      </div>

      <div className="h-64">
        <Line data={chartData} options={chartOptions} />
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>📅 {puntos.length} mediciones</span>
          <span>🛰️ Fuente: Copernicus + GEE Radar</span>
          <span>📈 Mediana: {promedio.toFixed(3)}</span>
        </div>
        {cortesDetectados > 0 && (
          <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400 mt-2 flex-wrap">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
              {cortesDetectados} corte{cortesDetectados > 1 ? 's' : ''} detectado
              {cortesDetectados > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GraficoNDVI;
