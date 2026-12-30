import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import StatusCard from './components/StatusCard';
import PrimaryButton from './components/PrimaryButton';
import LightControlForm from './components/LightControlForm';
import SensorHistoryTable from './components/SensorHistoryTable';
import './index.css';

const API_BASE = `http://${window.location.hostname || 'localhost'}:3000/v1`;

function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.innerWidth < 768);
  const [bffMode, setBffMode] = useState('auto'); // 'auto' | 'mobile' | 'web'
  const [sensors, setSensors] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [lightStatus, setLightStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingLight, setSavingLight] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const isMobileMode = bffMode === 'mobile' || (bffMode === 'auto' && isMobileViewport);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleResize = () => setIsMobileViewport(window.innerWidth < 768);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const loadApiData = useCallback(async () => {
    if (isMobileMode) {
      const [sensorRes, lightRes] = await Promise.all([
        axios.get(`${API_BASE}/sensor/mobile/dashboard`),
        axios.get(`${API_BASE}/light-control/mobile`),
      ]);
      const normalized = (sensorRes.data || []).map((item) => ({
        id: item.id,
        deviceName: item.id.includes('HUM') ? 'Kelembapan (DHT22)' : 'Suhu (DHT22)',
        reading: {
          current: item.v,
          unit: item.u,
          status: item.st,
        },
      }));
      return {
        sensorsData: normalized,
        historyData: [],
        lightData: lightRes.data,
      };
    }

    const [sensorRes, lightRes] = await Promise.all([
      axios.get(`${API_BASE}/sensor/web/analytics`),
      axios.get(`${API_BASE}/light-control/web`),
    ]);

    return {
      sensorsData: sensorRes.data?.latest ?? [],
      historyData: sensorRes.data?.history ?? [],
      lightData: lightRes.data,
    };
  }, [isMobileMode]);

  const fetchLatest = useCallback(
    async (showLoader = false) => {
      if (showLoader) setLoading(true);
      try {
        const { sensorsData, historyData, lightData } = await loadApiData();
        setSensors(sensorsData);
        setHistoryLogs(historyData);
        setLightStatus(lightData);
        setErrorMsg(null);
      } catch (error) {
        console.error('Gagal terhubung ke BFF NestJS:', error);
        setErrorMsg(
          'Gagal memuat data dari BFF NestJS. Pastikan backend berjalan di http://localhost:3000.',
        );
      } finally {
        setLoading(false);
      }
    },
    [loadApiData],
  );

  useEffect(() => {
    void fetchLatest(true);
    const timer = setInterval(() => {
      void fetchLatest(false);
    }, 5000);
    return () => clearInterval(timer);
  }, [fetchLatest]);

  const handleUpdateLight = async (payload) => {
    setSavingLight(true);
    try {
      const res = await axios.patch(`${API_BASE}/light-control`, payload);
      setLightStatus(res.data);
      setErrorMsg(null);
    } catch (error) {
      console.error('Gagal memperbarui status lampu:', error);
      const serverMsg = error.response?.data?.message;
      setErrorMsg(
        Array.isArray(serverMsg)
          ? serverMsg.join(', ')
          : serverMsg || 'Gagal mengirim perintah kendali lampu.',
      );
    } finally {
      setSavingLight(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-tech-bg flex items-center justify-center font-bold text-slate-700">
        Menghubungkan ke BFF NestJS (/v1)...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tech-bg p-safe-area font-sans text-slate-900">
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 bg-tech-danger text-white p-2 text-center z-50 text-xs font-bold">
          Anda sedang offline. Menampilkan data terakhir yang tersimpan.
        </div>
      )}

      {/* Header */}
      <header className="max-w-5xl mx-auto mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tech-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-tech-success"></span>
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter">
              SmartLab <span className="text-tech-primary">Monitor</span>
            </h1>
            <p className="text-slate-500 text-[10px] font-bold tracking-widest uppercase">
              ESP8266 + DHT22 • {isMobileMode ? 'BFF MOBILE MODE' : 'BFF DESKTOP MODE'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-[10px] font-bold">
            {['auto', 'web', 'mobile'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setBffMode(mode)}
                className={`px-2.5 py-1.5 rounded-md uppercase transition ${
                  bffMode === mode
                    ? 'bg-tech-primary text-white'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <PrimaryButton variant="primary" onClick={() => void fetchLatest(true)}>
            Refresh Data
          </PrimaryButton>
        </div>
      </header>

      {errorMsg && (
        <div className="max-w-5xl mx-auto mb-6 p-4 rounded-xl border-l-8 border-tech-danger bg-red-50 text-tech-danger text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Grid Kartu Sensor */}
      <main
        className={`max-w-5xl mx-auto grid gap-4 ${
          isMobileMode ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
        }`}
      >
        {Array.isArray(sensors) &&
          sensors.map((sensor) => (
            <StatusCard
              key={sensor.id}
              label={sensor.deviceName}
              value={sensor.reading.current}
              unit={sensor.reading.unit}
              status={sensor.reading.status}
              lastSeen={sensor.status?.lastSeen}
              isCompact={isMobileMode}
            />
          ))}
      </main>

      {/* Form Kendali Lampu Pintar */}
      {lightStatus && (
        <LightControlForm
          lightStatus={lightStatus}
          isMobileMode={isMobileMode}
          saving={savingLight}
          onToggle={() =>
            void handleUpdateLight({ isOn: !lightStatus.isOn })
          }
          onSave={(payload) => void handleUpdateLight(payload)}
        />
      )}

      {/* Tabel Riwayat Pembacaan Sensor (Desktop / BFF Web) */}
      {!isMobileMode && (
        <SensorHistoryTable records={historyLogs} isMobileMode={isMobileMode} />
      )}

      <footer className="max-w-5xl mx-auto mt-10 opacity-60 text-center">
        <p className="text-[10px] font-medium italic">
          SmartLab MVP • Auto-refresh setiap 5 detik • Swagger: http://localhost:3000/api/docs
        </p>
      </footer>
    </div>
  );
}

export default App;
