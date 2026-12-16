import { useEffect, useState, useRef } from 'react';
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
    Filler
} from 'chart.js';
import { listarMediciones, Medicion } from '../../services/mediciones.service';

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
    const [mediciones, setMediciones] = useState<Medicion[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    useEffect(() => {
        const cargarMediciones = async () => {
            if (!loteId || loteId === 0) {
                if (mountedRef.current) { setCargando(false); setMediciones([]); }
                return;
            }
            try {
                setCargando(true);
                const data = await listarMediciones(loteId);
                if (mountedRef.current) { setMediciones(data); setError(null); }
            } catch (err) {
                if (mountedRef.current) setError('No se pudieron cargar las mediciones');
            } finally {
                if (mountedRef.current) setCargando(false);
            }
        };
        cargarMediciones();
    }, [loteId]);

    if (cargando) return <div className="flex justify-center items-center h-64"><p className="text-gray-500">Cargando mediciones...</p></div>;
    if (error) return <div className="flex justify-center items-center h-64"><p className="text-red-500">{error}</p></div>;
    if (mediciones.length === 0) return <div className="flex justify-center items-center h-64 flex-col gap-2"><p className="text-gray-500">No hay mediciones NDVI para este lote</p></div>;

    const medicionesFiltradas = mediciones
        .filter(m => m.fuente === 'copernicus' || m.fuente === 'gee')
        .filter(m => m.ndvi !== null && m.ndvi !== undefined && !isNaN(m.ndvi))
        .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

    if (medicionesFiltradas.length === 0) return <div className="flex justify-center items-center h-64"><p className="text-gray-500">No hay mediciones para este lote</p></div>;

    const ultimoNDVI = medicionesFiltradas[medicionesFiltradas.length - 1]?.ndvi;
    const ndviValido = typeof ultimoNDVI === 'number' && !isNaN(ultimoNDVI) ? ultimoNDVI : 0;
    const fechaUltima = medicionesFiltradas[medicionesFiltradas.length - 1]?.fecha || '';

    const getEstadoCultivo = (ndvi: number) => {
        if (ndvi >= 0.80) return { texto: 'Máximo / saturado', color: 'text-yellow-600' };
        if (ndvi >= 0.65) return { texto: 'Ventana de corte', color: 'text-green-600' };
        if (ndvi >= 0.45) return { texto: 'Crecimiento', color: 'text-blue-600' };
        if (ndvi >= 0.25) return { texto: 'Rebrote', color: 'text-yellow-600' };
        return { texto: 'Rastrojo / post-corte', color: 'text-gray-600' };
    };

    const estado = getEstadoCultivo(ndviValido);
    const medicionesValidas = medicionesFiltradas.filter(m => typeof m.ndvi === 'number' && !isNaN(m.ndvi));

    // ✅ Cortes: backend o caída abrupta (>0.25)
    const cortesDetectados = medicionesValidas.filter((m, index) => {
        if (m.es_corte) return true;
        if (index > 0) {
            const anterior = medicionesValidas[index - 1];
            if (anterior && (anterior.ndvi - m.ndvi) > 0.25) return true;
        }
        return false;
    }).length;

    const etiquetaFuente = 'Copernicus + GEE';

    const chartData = {
        labels: medicionesValidas.map(m => {
            const fecha = new Date(m.fecha);
            return fecha.toLocaleDateString('es-AR', {
                day: '2-digit',
                month: 'short',
                timeZone: 'America/Argentina/Buenos_Aires'
            });
        }),
        datasets: [
            {
                label: 'NDVI',
                data: medicionesValidas.map(m => m.ndvi),
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0,
                // ✅ SOLO rojo si es corte, sino verde
                pointRadius: medicionesValidas.map((m, index) => {
                    const anterior = medicionesValidas[index - 1];
                    const esCaida = anterior && (anterior.ndvi - m.ndvi) > 0.25;
                    if (m.es_corte || esCaida) return 8;
                    return 3; // ✅ puntos chiquitos y discretos
                }),
                pointBackgroundColor: medicionesValidas.map((m, index) => {
                    const anterior = medicionesValidas[index - 1];
                    const esCaida = anterior && (anterior.ndvi - m.ndvi) > 0.25;
                    if (m.es_corte || esCaida) return '#ef4444'; // 🔴 rojo
                    return '#22c55e'; // 🟢 verde (todo el resto)
                }),
                pointBorderColor: medicionesValidas.map((m, index) => {
                    const anterior = medicionesValidas[index - 1];
                    const esCaida = anterior && (anterior.ndvi - m.ndvi) > 0.25;
                    if (m.es_corte || esCaida) return '#991b1b';
                    return '#ffffff';
                }),
                pointBorderWidth: medicionesValidas.map((m, index) => {
                    const anterior = medicionesValidas[index - 1];
                    const esCaida = anterior && (anterior.ndvi - m.ndvi) > 0.25;
                    if (m.es_corte || esCaida) return 2;
                    return 1;
                }),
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
                    label: function (context: any) {
                        const index = context.dataIndex;
                        const medicion = medicionesValidas[index];
                        const fuente = medicion?.fuente || 'copernicus';
                        let label = `NDVI: ${context.parsed.y.toFixed(3)} (${fuente})`;
                        const anterior = medicionesValidas[index - 1];
                        const esCaida = anterior && (anterior.ndvi - medicion.ndvi) > 0.25;
                        if (medicion?.es_corte || esCaida) label += ' ✂️ CORTE';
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
                    <p className="text-xs text-gray-400">Última medición: {fechaUltima ? new Date(fechaUltima).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' }) : 'Sin fecha'}</p>
                    <p className="text-sm font-bold text-gray-700 dark:text-gray-300">NDVI: {ndviValido.toFixed(3)}</p>
                </div>
            </div>
            <div className="h-64"><Line data={chartData} options={chartOptions} /></div>
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>📅 {medicionesValidas.length} mediciones</span>
                    <span>🛰️ Fuente: {etiquetaFuente}</span>
                    <span>📈 Mediana: {(medicionesValidas.reduce((sum, m) => sum + m.ndvi, 0) / medicionesValidas.length).toFixed(3)}</span>
                </div>
                {cortesDetectados > 0 && (
                    <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400 mt-2 flex-wrap">
                        <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                            {cortesDetectados} corte{cortesDetectados > 1 ? 's' : ''} detectado{cortesDetectados > 1 ? 's' : ''}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GraficoNDVI;