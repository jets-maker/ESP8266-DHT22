import React from 'react';

const badgeClass = {
  NORMAL: 'bg-blue-50 text-tech-primary border-blue-200',
  SUCCESS: 'bg-emerald-50 text-tech-success border-emerald-200',
  WARNING: 'bg-amber-50 text-tech-warning border-amber-200',
  DANGER: 'bg-red-50 text-tech-danger border-red-200',
};

const SensorHistoryTable = ({ records = [], isMobileMode = false }) => {
  if (!records.length) {
    return null;
  }

  return (
    <section className="max-w-5xl mx-auto mt-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">
            Riwayat Pembacaan Sensor DHT22
          </h3>
          <p className="text-[11px] text-slate-500">
            Log otomatis dari endpoint BFF Desktop (/v1/sensor/web/analytics)
          </p>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          {records.length} Log
        </span>
      </div>

      {isMobileMode ? (
        <ul className="divide-y divide-slate-100">
          {records.slice(0, 5).map((row) => (
            <li key={row.id} className="px-5 py-3 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-800">
                  {row.temperature}°C / {row.humidity}%
                </p>
                <p className="text-[10px] text-slate-400">
                  {new Date(row.timestamp).toLocaleTimeString('id-ID')} • {row.deviceName}
                </p>
              </div>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                  badgeClass[row.status] || badgeClass.NORMAL
                }`}
              >
                {row.status}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-5 font-bold">Waktu</th>
                <th className="py-3 px-5 font-bold">Perangkat</th>
                <th className="py-3 px-5 font-bold">Suhu</th>
                <th className="py-3 px-5 font-bold">Kelembapan</th>
                <th className="py-3 px-5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.slice(0, 10).map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-5 text-slate-600 font-medium">
                    {new Date(row.timestamp).toLocaleTimeString('id-ID')}
                  </td>
                  <td className="py-3 px-5 text-slate-800 font-semibold">
                    {row.deviceName}
                  </td>
                  <td className="py-3 px-5 font-black text-slate-900">
                    {row.temperature} °C
                  </td>
                  <td className="py-3 px-5 font-semibold text-slate-700">
                    {row.humidity} %
                  </td>
                  <td className="py-3 px-5">
                    <span
                      className={`text-[10px] font-black px-2.5 py-1 rounded border ${
                        badgeClass[row.status] || badgeClass.NORMAL
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default SensorHistoryTable;
