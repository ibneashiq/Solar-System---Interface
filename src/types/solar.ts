export type Language = 'en' | 'ur';

export type SunlightMode = 'day' | 'cloudy' | 'night';

export type BatteryLevel = 'charged' | 'low';

export type ChangeoverMode = 'inverter' | 'off' | 'direct';

export type ComponentId = 'solar' | 'db-box' | 'inverter' | 'battery' | 'wiring-diagram';

export type SwitchId =
  | 'sunlight'
  | 'keAvailable'
  | 'batteryLevel'
  | 'solarBreaker'
  | 'wifiSwitch'
  | 'keBreaker'
  | 'changeover'
  | 'outputBreaker'
  | 'inverterButton'
  | 'batteryButton';

export interface SystemState {
  // Environment simulation
  sunlight: SunlightMode;
  keAvailable: boolean;
  batteryLevel: BatteryLevel;

  // DB Box (Strict Left-to-Right physical order)
  solarBreaker: boolean; // Slot 1
  wifiSwitch: boolean; // Slot 2
  keBreaker: boolean; // Slot 3
  changeover: ChangeoverMode; // Slot 4 (UP = inverter, MID = off, DOWN = direct/0)
  outputBreaker: boolean; // Slot 5

  // Hardware units
  inverterButton: boolean; // Blue ring power button
  batteryButton: boolean; // DJDC battery power button

  // Cosmetic enclosure toggle (default open for easy clicking)
  dbCoverOpen: boolean;
}

export type BatteryFlowMode = 'charging' | 'discharging' | 'standby' | 'off';

export type HouseSource =
  | 'solar'
  | 'solar_battery'
  | 'solar_ke'
  | 'battery'
  | 'ke_inverter'
  | 'ke_bypass'
  | 'none';

export interface ComputedCircuit {
  // Indicators
  keIndicatorLight: boolean;
  wifiVoltage: number;
  wifiAmps: number;

  // Solar branch
  solarGeneratedWatts: number;
  solarWatts: number;
  solarActive: boolean;

  // KE branch
  keAfterWifi: boolean;
  keActive: boolean;

  // Battery branch
  batteryConnected: boolean;
  batteryHasEnergy: boolean;
  batteryMode: BatteryFlowMode;
  batterySoc: number;
  batteryAlarm: boolean;
  batteryWatts: number;

  // Inverter
  inverterHasSource: boolean;
  inverterSupplying: boolean;
  inverterBlueLight: boolean;
  inverterChargingLed: boolean;
  inverterFaultLed: boolean;
  inverterAfterBreaker5: boolean;
  inverterInputLabel: string;

  // House output
  housePowered: boolean;
  houseSource: HouseSource;
  loadWatts: number;
  bypassActive: boolean;
}

export interface ScenarioStep {
  id: string;
  switchId: SwitchId;
  text: { en: string; ur: string };
  isDone: (state: SystemState) => boolean;
}

export interface ScenarioPreset {
  id: 'normal-day' | 'night-backup' | 'emergency-bypass' | 'safe-shutdown';
  label: { en: string; ur: string };
  shortLabel: { en: string; ur: string };
  badgeColor: string;
  summary: { en: string; ur: string };
  targetState: Partial<SystemState>;
  steps: ScenarioStep[];
  highlightSwitches: SwitchId[];
}

export interface DiagnosticItem {
  switchId: SwitchId | null;
  severity: 'ok' | 'warning' | 'error';
  title: { en: string; ur: string };
  detail: { en: string; ur: string };
  fixLabel?: { en: string; ur: string };
  quickFix?: Partial<SystemState>;
}
