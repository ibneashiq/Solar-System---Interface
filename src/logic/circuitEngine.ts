import type { ComputedCircuit, HouseSource, SystemState } from '../types/solar';

export const INITIAL_STATE: SystemState = {
  sunlight: 'day',
  keAvailable: true,
  batteryLevel: 'charged',
  solarBreaker: true,
  wifiSwitch: true,
  keBreaker: true,
  changeover: 'inverter',
  outputBreaker: true,
  inverterButton: true,
  batteryButton: true,
  dbCoverOpen: true,
};

const BASE_HOME_LOAD_WATTS = 680;
const SOLAR_DAY_WATTS = 1840;
const SOLAR_CLOUDY_WATTS = 620;

export function computeCircuit(state: SystemState): ComputedCircuit {
  // 1. KE Grid availability controls the red K.E indicator light on DB Box
  const keIndicatorLight = state.keAvailable;

  // 2. KE passes through Slot 2 (Wi-Fi Voltage Protector)
  const keAfterWifi = state.keAvailable && state.wifiSwitch;

  // 3. KE passes through Slot 3 (KE AC Breaker) -> feeds Inverter AC Input & Slot 4 DIRECT (0)
  const keActive = keAfterWifi && state.keBreaker;

  // 4. Solar Array -> Slot 1 (Solar DC Breaker) -> Inverter PV Input
  const solarGeneratedWatts =
    state.sunlight === 'day'
      ? SOLAR_DAY_WATTS
      : state.sunlight === 'cloudy'
        ? SOLAR_CLOUDY_WATTS
        : 0;
  const solarActive = solarGeneratedWatts > 0 && state.solarBreaker;
  const solarWatts = solarActive ? solarGeneratedWatts : 0;

  // 5. Battery Unit (DJDC 24V Lithium)
  const batteryConnected = state.batteryButton;
  const batteryHasEnergy = state.batteryButton && state.batteryLevel === 'charged';

  // Inverter can run if it has ANY energy source (Solar, Charged Battery, or KE Grid)
  const inverterHasSource = solarActive || batteryHasEnergy || keActive;
  const inverterSupplying = state.inverterButton && inverterHasSource;
  const inverterBlueLight = inverterSupplying;

  // Battery charging / discharging directional logic
  // - Charging: Inverter receives Solar or KE AND battery switch is ON
  // - Discharging: Inverter ON, battery charged & ON, no KE, and Solar insufficient (< home load)
  let batteryMode: ComputedCircuit['batteryMode'] = 'off';
  let batteryWatts = 0;

  if (!batteryConnected) {
    batteryMode = 'off';
  } else if (solarActive || keActive) {
    batteryMode = 'charging';
    batteryWatts = state.batteryLevel === 'low' ? 680 : 210;
  } else if (state.inverterButton && batteryHasEnergy) {
    batteryMode = 'discharging';
    batteryWatts = BASE_HOME_LOAD_WATTS;
  } else {
    batteryMode = 'standby';
  }

  const batterySoc =
    state.batteryLevel === 'charged'
      ? batteryMode === 'charging'
        ? 90
        : batteryMode === 'discharging'
          ? 70
          : 80
      : batteryMode === 'charging'
        ? 20
        : 10;

  // Red ALM LED lights when battery is low/empty without a charging source
  const batteryAlarm = batteryConnected && state.batteryLevel === 'low' && !solarActive && !keActive;

  // 6. Inverter AC Output -> Slot 5 (Output/Load Breaker)
  const inverterAfterBreaker5 = inverterSupplying && state.outputBreaker;

  // 7. Slot 4 Changeover Switch determines what powers the house
  let housePowered = false;
  let houseSource: HouseSource = 'none';
  let bypassActive = false;

  if (state.changeover === 'inverter') {
    if (inverterAfterBreaker5) {
      housePowered = true;
      if (solarActive && keActive) {
        houseSource = solarWatts >= BASE_HOME_LOAD_WATTS ? 'solar' : 'solar_ke';
      } else if (solarActive) {
        houseSource = solarWatts >= BASE_HOME_LOAD_WATTS ? 'solar' : 'solar_battery';
      } else if (keActive) {
        houseSource = 'ke_inverter';
      } else if (batteryHasEnergy) {
        houseSource = 'battery';
      }
    }
  } else if (state.changeover === 'direct') {
    // CRITICAL BYPASS RULE: Powers house straight from KE even if Inverter, Solar, Battery & Slot 5 are OFF
    if (keActive) {
      housePowered = true;
      houseSource = 'ke_bypass';
      bypassActive = true;
    }
  } else {
    // MIDDLE ('off') disconnects house completely
    housePowered = false;
    houseSource = 'none';
  }

  const loadWatts = housePowered ? BASE_HOME_LOAD_WATTS : 0;

  // Simulated Wi-Fi Voltage Protector readout
  const wifiVoltage = state.keAvailable ? 226 : 0;
  let wifiAmps = 0;
  if (keActive) {
    if (bypassActive) {
      wifiAmps = +(loadWatts / 226).toFixed(1);
    } else if (batteryMode === 'charging' && !solarActive) {
      wifiAmps = +((loadWatts + batteryWatts) / 226).toFixed(1);
    } else if (!solarActive && housePowered) {
      wifiAmps = +(loadWatts / 226).toFixed(1);
    } else {
      wifiAmps = 0.2;
    }
  }

  // Inverter status LEDs & concise LCD source label
  const inverterChargingLed =
    state.inverterButton && batteryConnected && (solarActive || keActive) && batteryMode === 'charging';
  const inverterFaultLed =
    (state.inverterButton && !inverterHasSource) || (batteryAlarm && state.inverterButton);

  let inverterInputLabel = 'OFF';
  if (!state.inverterButton) {
    inverterInputLabel = 'STANDBY';
  } else if (!inverterHasSource) {
    inverterInputLabel = 'NO SRC';
  } else if (solarActive && batteryHasEnergy) {
    inverterInputLabel = 'PV + BATT';
  } else if (solarActive) {
    inverterInputLabel = 'PV SOLAR';
  } else if (keActive) {
    inverterInputLabel = 'KE LINE';
  } else if (batteryHasEnergy) {
    inverterInputLabel = 'BATT 24V';
  }

  return {
    keIndicatorLight,
    wifiVoltage,
    wifiAmps,
    solarGeneratedWatts,
    solarWatts,
    solarActive,
    keAfterWifi,
    keActive,
    batteryConnected,
    batteryHasEnergy,
    batteryMode,
    batterySoc,
    batteryAlarm,
    batteryWatts,
    inverterHasSource,
    inverterSupplying,
    inverterBlueLight,
    inverterChargingLed,
    inverterFaultLed,
    inverterAfterBreaker5,
    inverterInputLabel,
    housePowered,
    houseSource,
    loadWatts,
    bypassActive,
  };
}
