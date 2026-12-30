import { useMemo, useState } from 'react';
import { ReferenceModal } from './components/ReferenceModal';
import { ScenarioGuide } from './components/ScenarioGuide';
import { SchematicCanvas } from './components/SchematicCanvas';
import { TopControlBar } from './components/TopControlBar';
import { computeCircuit, INITIAL_STATE } from './logic/circuitEngine';
import { diagnoseSystem } from './data/scenarios';
import type {
  ComponentId,
  Language,
  ScenarioPreset,
  SwitchId,
  SystemState,
} from './types/solar';

export function App() {
  const [state, setState] = useState<SystemState>(INITIAL_STATE);
  const [lang, setLang] = useState<Language>('en');
  const [activeScenario, setActiveScenario] = useState<ScenarioPreset | null>(null);
  const [diagnosticMode, setDiagnosticMode] = useState(false);
  const [modalComponent, setModalComponent] = useState<ComponentId | null>(null);

  const circuit = useMemo(() => computeCircuit(state), [state]);
  const diagnostics = useMemo(() => diagnoseSystem(state, circuit), [state, circuit]);

  // Compute highlighted switches on the schematic for active scenario or diagnostic issues
  const highlights = useMemo(() => {
    const set = new Set<SwitchId>();
    if (diagnosticMode) {
      for (const issue of diagnostics) {
        if (issue.switchId) set.add(issue.switchId);
      }
    } else if (activeScenario) {
      // Highlight incomplete steps first; if all done, highlight key scenario switches
      const pending = activeScenario.steps.filter((s) => !s.isDone(state)).map((s) => s.switchId);
      const list = pending.length > 0 ? pending : activeScenario.highlightSwitches;
      for (const id of list) set.add(id);
    }
    return set;
  }, [activeScenario, diagnosticMode, diagnostics, state]);

  const handleSelectScenario = (preset: ScenarioPreset) => {
    setDiagnosticMode(false);
    setActiveScenario(preset);
    // Immediately apply scenario target state so family sees resulting flow AND highlighted switches
    setState((prev) => ({
      ...prev,
      ...preset.targetState,
      dbCoverOpen: true,
    }));
  };

  const handlePracticeScenario = (preset: ScenarioPreset) => {
    setDiagnosticMode(false);
    setActiveScenario(preset);
    // Give a realistic starting point opposite to the scenario so user can click each step
    if (preset.id === 'emergency-bypass') {
      setState((prev) => ({
        ...prev,
        keAvailable: true,
        wifiSwitch: true,
        keBreaker: true,
        changeover: 'inverter',
        inverterButton: true,
        dbCoverOpen: true,
      }));
    } else if (preset.id === 'safe-shutdown') {
      setState({ ...INITIAL_STATE, dbCoverOpen: true });
    } else if (preset.id === 'night-backup') {
      setState({
        ...INITIAL_STATE,
        sunlight: 'night',
        keAvailable: false,
        batteryLevel: 'charged',
        inverterButton: false,
        outputBreaker: false,
        dbCoverOpen: true,
      });
    } else {
      setState({
        ...INITIAL_STATE,
        solarBreaker: false,
        changeover: 'off',
        inverterButton: false,
        dbCoverOpen: true,
      });
    }
  };

  return (
    <div className="min-h-dvh text-slate-100">
      <TopControlBar
        state={state}
        lang={lang}
        onLangChange={setLang}
        onSunlightChange={(sunlight) => setState((p) => ({ ...p, sunlight }))}
        onKeToggle={(keAvailable) => setState((p) => ({ ...p, keAvailable }))}
        onBatteryLevelChange={(batteryLevel) => setState((p) => ({ ...p, batteryLevel }))}
        onOpenModal={setModalComponent}
        onReset={() => {
          setState(INITIAL_STATE);
          setActiveScenario(null);
          setDiagnosticMode(false);
        }}
      />

      <main className="pb-10">
        <ScenarioGuide
          state={state}
          circuit={circuit}
          lang={lang}
          activeScenario={activeScenario}
          diagnosticMode={diagnosticMode}
          diagnostics={diagnostics}
          onSelectScenario={handleSelectScenario}
          onApplyPresetState={handleSelectScenario}
          onPracticeScenario={handlePracticeScenario}
          onToggleDiagnose={() => {
            setDiagnosticMode((d) => !d);
            setActiveScenario(null);
          }}
          onClearGuide={() => {
            setActiveScenario(null);
            setDiagnosticMode(false);
          }}
          onQuickFix={(patch) => setState((p) => ({ ...p, ...patch, dbCoverOpen: true }))}
        />

        <SchematicCanvas
          state={state}
          circuit={circuit}
          lang={lang}
          highlights={highlights}
          onToggleSolarBreaker={() => setState((p) => ({ ...p, solarBreaker: !p.solarBreaker }))}
          onToggleWifiSwitch={() => setState((p) => ({ ...p, wifiSwitch: !p.wifiSwitch }))}
          onToggleKeBreaker={() => setState((p) => ({ ...p, keBreaker: !p.keBreaker }))}
          onSetChangeover={(changeover) => setState((p) => ({ ...p, changeover }))}
          onToggleOutputBreaker={() => setState((p) => ({ ...p, outputBreaker: !p.outputBreaker }))}
          onToggleInverterButton={() => setState((p) => ({ ...p, inverterButton: !p.inverterButton }))}
          onToggleBatteryButton={() => setState((p) => ({ ...p, batteryButton: !p.batteryButton }))}
          onToggleDbCover={() => setState((p) => ({ ...p, dbCoverOpen: !p.dbCoverOpen }))}
          onOpenModal={setModalComponent}
        />
      </main>

      <ReferenceModal
        componentId={modalComponent}
        lang={lang}
        onClose={() => setModalComponent(null)}
      />
    </div>
  );
}

export default App;
