import React from 'react';

const StatusCard = ({ label, title, value, unit, status, lastSeen, isCompact }) => {
  const displayLabel = label || title;
  const normalizedStatus = status === 'OK' ? 'NORMAL' : status;

  const statusStyles = {
    NORMAL: 'border-tech-primary bg-blue-50 text-tech-primary',
    SUCCESS: 'border-tech-success bg-emerald-50 text-tech-success',
    WARNING: 'border-tech-warning bg-amber-50 text-tech-warning',
    DANGER: 'border-tech-danger bg-red-50 text-tech-danger',
    default: 'border-gray-200 bg-tech-bg text-gray-500',
  };

  const badgeLabels = {
    NORMAL: 'NORMAL',
    SUCCESS: 'OPTIMAL',
    WARNING: 'WARNING',
    DANGER: 'ACTION REQUIRED',
  };

  const currentStyle = statusStyles[normalizedStatus] || statusStyles.default;

  return (
    <div className={`p-safe-area rounded-xl border-l-8 shadow-sm transition-all ${currentStyle}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">
          {displayLabel}
        </p>
        {isCompact && (
          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-white/70 border border-black/5">
            {normalizedStatus || 'INFO'}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1 mt-1">
        <h2 className="text-3xl font-black text-slate-900">{value}</h2>
        <span className="text-sm font-medium">{unit}</span>
      </div>

      {!isCompact && (
        <div className="mt-4 pt-3 border-t border-black/5 flex justify-between items-center text-[10px]">
          <span className="font-medium">
            {lastSeen
              ? `UPDATE: ${new Date(lastSeen).toLocaleTimeString('id-ID')}`
              : 'INTEGRITY STATUS:'}
          </span>
          <span className="font-black px-2 py-0.5 rounded bg-white/70 border border-black/5">
            {badgeLabels[normalizedStatus] || 'UNKNOWN'}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatusCard;
