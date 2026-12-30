import {
  BatteryCharging,
  BatteryWarning,
  Cloud,
  FileImage,
  Globe2,
  Moon,
  RotateCcw,
  Sun,
  Zap,
  ZapOff,
} from 'lucide-react';
import type { BatteryLevel, ComponentId, Language, SunlightMode, SystemState } from '../types/solar';
import { UI_TEXT } from '../data/i18n';

interface TopControlBarProps {
  state: SystemState;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onSunlightChange: (mode: SunlightMode) => void;
  onKeToggle: (available: boolean) => void;
  onBatteryLevelChange: (level: BatteryLevel) => void;
  onOpenModal: (id: ComponentId) => void;
  onReset: () => void;
}

export function TopControlBar({
  state,
  lang,
  onLangChange,
  onSunlightChange,
  onKeToggle,
  onBatteryLevelChange,
  onOpenModal,
  onReset,
}: TopControlBarProps) {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand / Title */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <Sun className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                {UI_TEXT.appTitle[lang]}
              </h1>
              <p className="text-xs text-slate-400">{UI_TEXT.appSubtitle[lang]}</p>
            </div>
          </div>

          {/* Mobile language pill */}
          <button
            type="button"
            onClick={() => onLangChange(lang === 'en' ? 'ur' : 'en')}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300 lg:hidden"
            aria-label="Toggle language between English and Roman Urdu"
          >
            <Globe2 className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            {lang === 'en' ? 'Roman Urdu' : 'English'}
          </button>
        </div>

        {/* Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Sunlight */}
          <div
            className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-1"
            role="group"
            aria-label={UI_TEXT.sunlight[lang]}
          >
            {(
              [
                { id: 'day', icon: Sun, label: UI_TEXT.day[lang], active: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
                { id: 'cloudy', icon: Cloud, label: UI_TEXT.cloudy[lang], active: 'bg-amber-400/15 text-amber-200 border-amber-400/30' },
                { id: 'night', icon: Moon, label: UI_TEXT.night[lang], active: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' },
              ] as const
            ).map(({ id, icon: Icon, label, active }) => {
              const selected = state.sunlight === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSunlightChange(id)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    selected
                      ? active
                      : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* KE Grid */}
          <div
            className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-1"
            role="group"
            aria-label={UI_TEXT.keGrid[lang]}
          >
            <button
              type="button"
              onClick={() => onKeToggle(true)}
              aria-pressed={state.keAvailable}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                state.keAvailable
                  ? 'border-cyan-500/40 bg-cyan-500/20 text-cyan-200'
                  : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>KE {UI_TEXT.gridOn[lang]}</span>
            </button>
            <button
              type="button"
              onClick={() => onKeToggle(false)}
              aria-pressed={!state.keAvailable}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                !state.keAvailable
                  ? 'border-rose-500/40 bg-rose-500/20 text-rose-200'
                  : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <ZapOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{UI_TEXT.loadShedding[lang]}</span>
            </button>
          </div>

          {/* Battery Level */}
          <div
            className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-1"
            role="group"
            aria-label={UI_TEXT.batterySim[lang]}
          >
            <button
              type="button"
              onClick={() => onBatteryLevelChange('charged')}
              aria-pressed={state.batteryLevel === 'charged'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                state.batteryLevel === 'charged'
                  ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                  : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <BatteryCharging className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{UI_TEXT.charged[lang]}</span>
            </button>
            <button
              type="button"
              onClick={() => onBatteryLevelChange('low')}
              aria-pressed={state.batteryLevel === 'low'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                state.batteryLevel === 'low'
                  ? 'border-amber-500/40 bg-amber-500/20 text-amber-200'
                  : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <BatteryWarning className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{UI_TEXT.lowEmpty[lang]}</span>
            </button>
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenModal('wiring-diagram')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              title={UI_TEXT.diagramBtn[lang]}
            >
              <FileImage className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span className="hidden sm:inline">{UI_TEXT.diagramBtn[lang]}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
              title={UI_TEXT.resetBtn[lang]}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{UI_TEXT.resetBtn[lang]}</span>
            </button>

            <button
              type="button"
              onClick={() => onLangChange(lang === 'en' ? 'ur' : 'en')}
              className="hidden items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20 lg:inline-flex"
              aria-label="Toggle language between English and Roman Urdu"
            >
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'en' ? 'EN / Roman Urdu' : 'Roman Urdu / EN'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
