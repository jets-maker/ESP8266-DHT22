import React, { useEffect, useState } from 'react';
import PrimaryButton from './PrimaryButton';

const LightControlForm = ({ lightStatus, isMobileMode, saving, onToggle, onSave }) => {
  const isLightOn = Boolean(lightStatus?.isOn);
  const serverBrightness = lightStatus?.brightness ?? 75;
  const lightLevel = lightStatus?.level ?? (isLightOn ? 'Normal' : 'Off');

  const [brightnessInput, setBrightnessInput] = useState(serverBrightness);

  useEffect(() => {
    setBrightnessInput(serverBrightness);
  }, [serverBrightness]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ isOn: isLightOn, brightness: Number(brightnessInput) });
  };

  return (
    <section className="max-w-5xl mx-auto mt-6">
      <form
        onSubmit={handleSubmit}
        className={`p-safe-area rounded-xl border-l-8 shadow-sm transition-all ${
          isLightOn
            ? 'border-tech-warning bg-amber-50 text-slate-900'
            : 'border-slate-300 bg-white text-slate-600'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className={`text-[10px] font-bold uppercase tracking-widest ${
                isLightOn ? 'text-tech-warning' : 'text-slate-400'
              }`}
            >
              SMART LIGHT CONTROL ({isMobileMode ? 'BFF MOBILE' : 'BFF WEB'})
            </p>
            <div className="flex items-baseline gap-3 mt-1">
              <h2 className="text-2xl font-black">
                {isLightOn ? 'Lampu ON' : 'Lampu OFF'}
              </h2>
              {!isMobileMode && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/80 border border-black/10">
                  Level: {lightLevel}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isMobileMode && (
              <div className="text-right mr-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  BRIGHTNESS
                </p>
                <p className="text-2xl font-black">
                  {brightnessInput}
                  <span className="text-sm font-medium">%</span>
                </p>
              </div>
            )}

            <PrimaryButton
              variant={isLightOn ? 'warning' : 'success'}
              disabled={saving}
              onClick={onToggle}
            >
              {isLightOn ? 'Matikan Lampu' : 'Nyalakan Lampu'}
            </PrimaryButton>
          </div>
        </div>

        {!isMobileMode && (
          <div className="mt-4 pt-4 border-t border-black/10 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <label
                htmlFor="brightness-range"
                className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1"
              >
                Atur Kecerahan (0–100%)
              </label>
              <input
                id="brightness-range"
                type="range"
                min={0}
                max={100}
                value={brightnessInput}
                onChange={(e) => setBrightnessInput(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <PrimaryButton type="submit" variant="primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Kecerahan'}
            </PrimaryButton>
          </div>
        )}
      </form>
    </section>
  );
};

export default LightControlForm;
