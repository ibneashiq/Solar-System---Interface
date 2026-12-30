import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  HelpCircle,
  Moon,
  PowerOff,
  ShieldAlert,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import type { ComputedCircuit, DiagnosticItem, Language, ScenarioPreset, SystemState } from '../types/solar';
import { UI_TEXT } from '../data/i18n';
import { SCENARIO_PRESETS } from '../data/scenarios';

interface ScenarioGuideProps {
  state: SystemState;
  circuit: ComputedCircuit;
  lang: Language;
  activeScenario: ScenarioPreset | null;
  diagnosticMode: boolean;
  diagnostics: DiagnosticItem[];
  onSelectScenario: (preset: ScenarioPreset) => void;
  onApplyPresetState: (preset: ScenarioPreset) => void;
  onPracticeScenario: (preset: ScenarioPreset) => void;
  onToggleDiagnose: () => void;
  onClearGuide: () => void;
  onQuickFix: (patch: Partial<SystemState>) => void;
}

const PRESET_ICONS: Record<ScenarioPreset['id'], typeof Sun> = {
  'normal-day': Sun,
  'night-backup': Moon,
  'emergency-bypass': ShieldAlert,
  'safe-shutdown': PowerOff,
};

const PRESET_STYLES: Record<ScenarioPreset['id'], { active: string; idle: string }> = {
  'normal-day': {
    active: 'border-amber-400/70 bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30',
    idle: 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-amber-500/40 hover:bg-amber-500/5',
  },
  'night-backup': {
    active: 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30',
    idle: 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-emerald-500/40 hover:bg-emerald-500/5',
  },
  'emergency-bypass': {
    active: 'border-cyan-400/70 bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/30',
    idle: 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-cyan-500/40 hover:bg-cyan-500/5',
  },
  'safe-shutdown': {
    active: 'border-rose-400/70 bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30',
    idle: 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-rose-500/40 hover:bg-rose-500/5',
  },
};

export function ScenarioGuide({
  state,
  circuit,
  lang,
  activeScenario,
  diagnosticMode,
  diagnostics,
  onSelectScenario,
  onApplyPresetState,
  onPracticeScenario,
  onToggleDiagnose,
  onClearGuide,
  onQuickFix,
}: ScenarioGuideProps) {
  return (
    <section className="mx-auto max-w-[1360px] px-4 pt-3 sm:px-6" aria-label={UI_TEXT.presetsTitle[lang]}>
      <div className="flex flex-wrap items-center gap-2">
        {SCENARIO_PRESETS.map((preset) => {
          const Icon = PRESET_ICONS[preset.id];
          const isActive = activeScenario?.id === preset.id && !diagnosticMode;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectScenario(preset)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-[13px] ${
                isActive ? PRESET_STYLES[preset.id].active : PRESET_STYLES[preset.id].idle
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{preset.shortLabel[lang]}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onToggleDiagnose}
          aria-pressed={diagnosticMode}
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:ml-auto sm:text-[13px] ${
            diagnosticMode
              ? 'border-violet-400/70 bg-violet-500/20 text-violet-100 ring-1 ring-violet-400/30'
              : !circuit.housePowered
                ? 'border-rose-500/60 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-violet-500/40 hover:bg-violet-500/10'
          }`}
        >
          <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{UI_TEXT.diagnoseBtn[lang]}</span>
        </button>
      </div>

      {/* Active Scenario Step-by-Step Panel */}
      {activeScenario && !diagnosticMode && (
        <div className="mt-3 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-lg shadow-black/25">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-50 sm:text-base">
                {activeScenario.label[lang]}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {activeScenario.summary[lang]}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onApplyPresetState(activeScenario)}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                {UI_TEXT.applyAll[lang]}
              </button>
              <button
                type="button"
                onClick={() => onPracticeScenario(activeScenario)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
              >
                {UI_TEXT.practiceMode[lang]}
              </button>
              <button
                type="button"
                onClick={onClearGuide}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-800/80 text-slate-400 transition hover:text-white"
                aria-label={UI_TEXT.closeGuide[lang]}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {activeScenario.steps.map((step) => {
              const done = step.isDone(state);
              return (
                <li
                  key={step.id}
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs leading-snug transition ${
                    done
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                      : 'border-slate-700/70 bg-slate-950/60 text-slate-200'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  )}
                  <span>{step.text[lang]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Dynamic Diagnostic Panel */}
      {diagnosticMode && (
        <div className="mt-3 rounded-2xl border border-violet-500/40 bg-slate-900/95 p-4 shadow-lg shadow-black/25">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-50 sm:text-base">
                {UI_TEXT.diagnoseBtn[lang]}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClearGuide}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-800/80 text-slate-400 transition hover:text-white"
              aria-label={UI_TEXT.closeGuide[lang]}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {diagnostics.map((item, idx) => (
              <div
                key={`${item.switchId ?? 'ok'}-${idx}`}
                className={`flex flex-col justify-between gap-2 rounded-xl border p-3 ${
                  item.severity === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : item.severity === 'warning'
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {item.severity === 'ok' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        item.severity === 'warning' ? 'text-amber-400' : 'text-rose-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-50 sm:text-sm">{item.title[lang]}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.detail[lang]}</p>
                  </div>
                </div>

                {item.quickFix && item.fixLabel && (
                  <button
                    type="button"
                    onClick={() => onQuickFix(item.quickFix!)}
                    className="self-start rounded-lg border border-slate-500/50 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-100 transition hover:border-cyan-400 hover:text-cyan-200"
                  >
                    {item.fixLabel[lang]}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
