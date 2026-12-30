import type { ComputedCircuit, DiagnosticItem, ScenarioPreset, SystemState } from '../types/solar';

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'normal-day',
    label: { en: 'Normal Day Operation', ur: 'Normal Din Ka Mode' },
    shortLabel: { en: 'Normal Day', ur: 'Normal Din' },
    badgeColor: 'amber',
    summary: {
      en: 'Solar powers the house and keeps the battery charged while KE stays ready on standby.',
      ur: 'Dhoop se ghar chalta hai aur battery charge rehti hai. KE backup par ready rehti hai.',
    },
    targetState: {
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
    },
    highlightSwitches: ['solarBreaker', 'changeover', 'inverterButton', 'outputBreaker'],
    steps: [
      {
        id: 'nd-1',
        switchId: 'solarBreaker',
        text: {
          en: 'Turn ON Slot 1 (SOLAR blue breaker) so roof panels feed the inverter.',
          ur: 'Slot 1 (SOLAR neela breaker) UP / ON rakhein.',
        },
        isDone: (s) => s.solarBreaker,
      },
      {
        id: 'nd-2',
        switchId: 'wifiSwitch',
        text: {
          en: 'Keep Slot 2 (WIFI protector) and Slot 3 (KE breaker) ON for grid protection.',
          ur: 'Slot 2 (WIFI switch) aur Slot 3 (KE breaker) ON rakhein.',
        },
        isDone: (s) => s.wifiSwitch && s.keBreaker,
      },
      {
        id: 'nd-3',
        switchId: 'batteryButton',
        text: {
          en: 'Keep the DJDC Battery ON so extra solar energy charges it.',
          ur: 'DJDC Battery ka button ON rakhein taa ke battery charge hoti rahe.',
        },
        isDone: (s) => s.batteryButton,
      },
      {
        id: 'nd-4',
        switchId: 'inverterButton',
        text: {
          en: 'Ensure the Inverter Blue Light button is ON.',
          ur: 'Inverter ka neela (Blue Light) button ON hona chahiye.',
        },
        isDone: (s) => s.inverterButton,
      },
      {
        id: 'nd-5',
        switchId: 'changeover',
        text: {
          en: 'Keep Slot 5 (OUTPUT) ON and Slot 4 Changeover UP on INVERTER (4).',
          ur: 'Slot 5 ON aur Slot 4 Changeover ko UP (INVERTER 4) par rakhein.',
        },
        isDone: (s) => s.outputBreaker && s.changeover === 'inverter',
      },
    ],
  },
  {
    id: 'night-backup',
    label: { en: 'Night Backup Mode', ur: 'Raat / Load Shedding Backup' },
    shortLabel: { en: 'Night Backup', ur: 'Raat Backup' },
    badgeColor: 'emerald',
    summary: {
      en: 'No sun and KE load shedding: the DJDC 24V Lithium battery smoothly powers the house through the inverter.',
      ur: 'Dhoop aur KE dono band: DJDC battery inverter ke zariye ghar ki light chala rahi hai.',
    },
    targetState: {
      sunlight: 'night',
      keAvailable: false,
      batteryLevel: 'charged',
      solarBreaker: true,
      wifiSwitch: true,
      keBreaker: true,
      changeover: 'inverter',
      outputBreaker: true,
      inverterButton: true,
      batteryButton: true,
    },
    highlightSwitches: ['batteryButton', 'inverterButton', 'outputBreaker', 'changeover'],
    steps: [
      {
        id: 'nb-1',
        switchId: 'batteryButton',
        text: {
          en: 'Confirm the DJDC Battery power button is ON (blue SOC bars glowing).',
          ur: 'Check karein ke DJDC Battery ON ho aur neeli bars jal rahi hon.',
        },
        isDone: (s) => s.batteryButton,
      },
      {
        id: 'nb-2',
        switchId: 'inverterButton',
        text: {
          en: 'Keep the Inverter Blue Light button ON — it converts 24V DC to house AC.',
          ur: 'Inverter ka neela button ON rakhein taa ke battery se AC bijli bane.',
        },
        isDone: (s) => s.inverterButton,
      },
      {
        id: 'nb-3',
        switchId: 'outputBreaker',
        text: {
          en: 'Keep Slot 5 (OUTPUT breaker) ON so inverter power reaches the changeover.',
          ur: 'Slot 5 (OUTPUT breaker) ON rakhein.',
        },
        isDone: (s) => s.outputBreaker,
      },
      {
        id: 'nb-4',
        switchId: 'changeover',
        text: {
          en: 'Keep Slot 4 Changeover UP on INVERTER (4). Switch off heavy appliances (iron/AC) to save battery.',
          ur: 'Slot 4 UP (INVERTER 4) par rakhein. Battery bachane ke liye istri/motor band rakhein.',
        },
        isDone: (s) => s.changeover === 'inverter',
      },
    ],
  },
  {
    id: 'emergency-bypass',
    label: { en: 'Emergency KE Bypass (Inverter Fault)', ur: 'Emergency Bypass (Inverter Kharab Ho)' },
    shortLabel: { en: 'KE Bypass', ur: 'KE Bypass' },
    badgeColor: 'cyan',
    summary: {
      en: 'Bypasses the inverter completely so the house runs straight on K-Electric — works even with Inverter, Solar, Battery & Slot 5 OFF.',
      ur: 'Inverter band ya kharab ho to ghar seedha K-Electric par chala dein — Solar/Battery/Inverter band hon tab bhi bijli chalegi.',
    },
    targetState: {
      keAvailable: true,
      wifiSwitch: true,
      keBreaker: true,
      changeover: 'direct',
      inverterButton: false,
      outputBreaker: false,
      solarBreaker: false,
      batteryButton: false,
    },
    highlightSwitches: ['changeover', 'wifiSwitch', 'keBreaker', 'inverterButton'],
    steps: [
      {
        id: 'eb-1',
        switchId: 'keAvailable',
        text: {
          en: 'Check that the Red K.E indicator light at top of DB Box is glowing.',
          ur: 'DB Box ke upar laal K.E light check karein ke aa rahi hai.',
        },
        isDone: (s) => s.keAvailable,
      },
      {
        id: 'eb-2',
        switchId: 'wifiSwitch',
        text: {
          en: 'Keep Slot 2 (WIFI protector) and Slot 3 (KE breaker) ON.',
          ur: 'Slot 2 (WIFI) aur Slot 3 (KE breaker) dono ON hon.',
        },
        isDone: (s) => s.wifiSwitch && s.keBreaker,
      },
      {
        id: 'eb-3',
        switchId: 'changeover',
        text: {
          en: 'Flip Slot 4 Changeover ALL THE WAY DOWN to DIRECT (0). House runs directly on KE!',
          ur: 'Slot 4 Changeover ko BILKUL NEECHAY DIRECT (0) par kar dein. Ghar seedha KE par chalay ga!',
        },
        isDone: (s) => s.changeover === 'direct',
      },
      {
        id: 'eb-4',
        switchId: 'inverterButton',
        text: {
          en: 'Turn OFF Inverter Blue Button (and Slot 5, Solar 1, Battery if calling a technician).',
          ur: 'Inverter ka neela button band kar dein (aur technician ke liye Slot 5, Solar 1, Battery bhi band karein).',
        },
        isDone: (s) => !s.inverterButton,
      },
    ],
  },
  {
    id: 'safe-shutdown',
    label: { en: 'Complete Safe Shutdown', ur: 'Poora System Safely Band Karein' },
    shortLabel: { en: 'Safe Shutdown', ur: 'Safe Band' },
    badgeColor: 'rose',
    summary: {
      en: 'Follow this exact order before electrical repairs, storms, or long vacations to avoid arcing or damage.',
      ur: 'Repair ya safar se pehle is tarteeb se band karein taa ke spark ya nuqsan na ho.',
    },
    targetState: {
      outputBreaker: false,
      changeover: 'off',
      inverterButton: false,
      solarBreaker: false,
      keBreaker: false,
      batteryButton: false,
    },
    highlightSwitches: ['outputBreaker', 'inverterButton', 'solarBreaker', 'keBreaker', 'batteryButton', 'changeover'],
    steps: [
      {
        id: 'sd-1',
        switchId: 'outputBreaker',
        text: {
          en: '1. Turn OFF Slot 5 (OUTPUT / LOAD breaker) first to remove house load.',
          ur: '1. Sab se pehle Slot 5 (OUTPUT breaker) band karein.',
        },
        isDone: (s) => !s.outputBreaker,
      },
      {
        id: 'sd-2',
        switchId: 'inverterButton',
        text: {
          en: '2. Press the Inverter Blue Power Button to turn the inverter OFF.',
          ur: '2. Inverter ka neela power button daba kar band karein.',
        },
        isDone: (s) => !s.inverterButton,
      },
      {
        id: 'sd-3',
        switchId: 'solarBreaker',
        text: {
          en: '3. Turn OFF Slot 1 (SOLAR blue DC breaker).',
          ur: '3. Slot 1 (SOLAR neela DC breaker) band karein.',
        },
        isDone: (s) => !s.solarBreaker,
      },
      {
        id: 'sd-4',
        switchId: 'keBreaker',
        text: {
          en: '4. Turn OFF Slot 3 (KE AC breaker).',
          ur: '4. Slot 3 (KE laal AC breaker) band karein.',
        },
        isDone: (s) => !s.keBreaker,
      },
      {
        id: 'sd-5',
        switchId: 'batteryButton',
        text: {
          en: '5. Turn OFF the DJDC Battery power button last.',
          ur: '5. Aakhir mein DJDC Battery ka button band karein.',
        },
        isDone: (s) => !s.batteryButton,
      },
      {
        id: 'sd-6',
        switchId: 'changeover',
        text: {
          en: '6. Set Slot 4 Changeover to MIDDLE (OFF) position.',
          ur: '6. Slot 4 Changeover ko BEECH (OFF) par rakhein.',
        },
        isDone: (s) => s.changeover === 'off',
      },
    ],
  },
];

export function diagnoseSystem(state: SystemState, circuit: ComputedCircuit): DiagnosticItem[] {
  const issues: DiagnosticItem[] = [];

  if (circuit.housePowered) {
    if (circuit.bypassActive) {
      issues.push({
        switchId: 'changeover',
        severity: 'warning',
        title: {
          en: 'House is running on KE Direct Bypass',
          ur: 'Ghar seedha KE Bypass par chal raha hai',
        },
        detail: {
          en: 'Power is flowing directly from K-Electric because Slot 4 is DOWN on DIRECT (0). Solar and battery are bypassed. If your inverter is working fine, flip Slot 4 UP to INVERTER (4).',
          ur: 'Slot 4 neechay DIRECT (0) par hai is liye ghar seedha KE se chal raha hai (solar/battery use nahi ho rahe). Agar inverter theek hai to Slot 4 upar INVERTER (4) par karein.',
        },
        fixLabel: { en: 'Switch Back to Inverter', ur: 'Wapas Inverter Par Karein' },
        quickFix: { changeover: 'inverter', inverterButton: true, outputBreaker: true },
      });
    } else {
      issues.push({
        switchId: null,
        severity: 'ok',
        title: {
          en: 'Everything looks good! House has power.',
          ur: 'Sab kuch theek hai! Ghar mein bijli aa rahi hai.',
        },
        detail: {
          en:
            circuit.batteryMode === 'discharging'
              ? 'Running smoothly on DJDC Battery backup. Turn off heavy loads (iron, geyser, AC) to extend backup time.'
              : 'Power is flowing normally through the inverter to the house.',
          ur:
            circuit.batteryMode === 'discharging'
              ? 'Ghar DJDC Battery backup par theek chal raha hai. Zyada backup ke liye bhaari cheezein (istri, AC) band rakhein.'
              : 'Inverter ke zariye ghar mein bijli normal chal rahi hai.',
        },
      });
    }
    return issues;
  }

  // House has NO POWER — check exact blocker in physical order!
  if (state.changeover === 'off') {
    issues.push({
      switchId: 'changeover',
      severity: 'error',
      title: {
        en: 'Slot 4 Changeover Switch is in the MIDDLE (OFF)',
        ur: 'Slot 4 Changeover BEECH (OFF) par hai',
      },
      detail: {
        en: 'When Slot 4 is centered, the house is disconnected from BOTH Inverter and K-Electric. Flip it UP for Inverter/Solar or DOWN for KE Direct Bypass.',
        ur: 'Jab Slot 4 beech mein hota hai to ghar ki poori bijli band rehti hai. Inverter ke liye UPAR (4) ya seedha KE ke liye NEECHAY (0) karein.',
      },
      fixLabel: { en: 'Flip UP to Inverter (4)', ur: 'UPAR Inverter (4) Karein' },
      quickFix: { changeover: 'inverter' },
    });
    return issues;
  }

  if (state.changeover === 'direct') {
    if (!state.keAvailable) {
      issues.push({
        switchId: 'keAvailable',
        severity: 'error',
        title: {
          en: 'KE Bypass selected, but K-Electric is OFF (Load Shedding)',
          ur: 'Bypass laga hai lekin K-Electric (KE) band hai',
        },
        detail: {
          en: 'The red K.E indicator light is off, so there is no utility power to bypass. Flip Slot 4 UP to INVERTER (4) to use Solar or Battery backup.',
          ur: 'Laal K.E light band hai (load shedding hai). Solar ya Battery backup ke liye Slot 4 ko UPAR INVERTER (4) par karein.',
        },
        fixLabel: { en: 'Use Inverter Backup', ur: 'Inverter Backup Par Karein' },
        quickFix: { changeover: 'inverter' },
      });
    }
    if (!state.wifiSwitch) {
      issues.push({
        switchId: 'wifiSwitch',
        severity: 'error',
        title: {
          en: 'Slot 2 (Wi-Fi Voltage Protector) is OFF',
          ur: 'Slot 2 (WIFI Voltage Protector) band hai',
        },
        detail: {
          en: 'KE power enters the DB box through Slot 2 first. Turn Slot 2 ON so KE reaches the KE Breaker and Bypass line.',
          ur: 'KE ki bijli pehle Slot 2 (WIFI) se guzarti hai. Ise ON karein taa ke bijli aage ja sakay.',
        },
        fixLabel: { en: 'Turn ON Slot 2', ur: 'Slot 2 ON Karein' },
        quickFix: { wifiSwitch: true },
      });
    }
    if (!state.keBreaker) {
      issues.push({
        switchId: 'keBreaker',
        severity: 'error',
        title: {
          en: 'Slot 3 (KE AC Breaker) is OFF',
          ur: 'Slot 3 (KE laal breaker) band hai',
        },
        detail: {
          en: 'Your KE Breaker (Slot 3) is switched OFF, cutting off K-Electric to both the Inverter and the Direct Bypass terminal.',
          ur: 'Slot 3 (KE breaker) neechay/band hai. Ise UPAR ON karein taa ke KE Bypass chal sakay.',
        },
        fixLabel: { en: 'Turn ON Slot 3', ur: 'Slot 3 ON Karein' },
        quickFix: { keBreaker: true },
      });
    }
    return issues;
  }

  // Changeover === 'inverter', check output path backwards from house
  if (!state.outputBreaker) {
    issues.push({
      switchId: 'outputBreaker',
      severity: 'error',
      title: {
        en: 'Slot 5 (OUTPUT / LOAD Breaker) is OFF',
        ur: 'Slot 5 (OUTPUT breaker) band hai',
      },
      detail: {
        en: 'Even if the inverter is running, Slot 5 blocks AC power from reaching the house. Flip Slot 5 UP to turn house power back on.',
        ur: 'Slot 5 band hone ki wajah se inverter se ghar tak bijli nahi pohanch rahi. Ise UPAR ON karein.',
      },
      fixLabel: { en: 'Turn ON Slot 5', ur: 'Slot 5 ON Karein' },
      quickFix: { outputBreaker: true },
    });
  }

  if (!state.inverterButton) {
    issues.push({
      switchId: 'inverterButton',
      severity: 'error',
      title: {
        en: 'The Inverter Blue Light Button is OFF',
        ur: 'Inverter ka neela (Blue Light) button band hai',
      },
      detail: {
        en: 'Press the circular button on the front of the Inverex Veyron II inverter until the blue ring lights up.',
        ur: 'Inverex inverter ke samne wala gol button dabayein jab tak neeli light jal na jaye.',
      },
      fixLabel: { en: 'Turn Inverter ON', ur: 'Inverter ON Karein' },
      quickFix: { inverterButton: true },
    });
  }

  if (!circuit.inverterHasSource) {
    if (!state.solarBreaker && state.sunlight !== 'night') {
      issues.push({
        switchId: 'solarBreaker',
        severity: 'error',
        title: {
          en: 'Sunlight is available, but Slot 1 (SOLAR Breaker) is OFF',
          ur: 'Dhoop hai magar Slot 1 (SOLAR breaker) band hai',
        },
        detail: {
          en: 'Flip Slot 1 UP so your rooftop solar panels can power the inverter and charge the battery.',
          ur: 'Slot 1 neela breaker UPAR ON karein taa ke chhat ke solar panel se bijli aaye.',
        },
        fixLabel: { en: 'Turn ON Solar Breaker', ur: 'Solar Breaker ON Karein' },
        quickFix: { solarBreaker: true },
      });
    }

    if (!state.batteryButton) {
      issues.push({
        switchId: 'batteryButton',
        severity: 'warning',
        title: {
          en: 'DJDC Battery is switched OFF',
          ur: 'DJDC Battery ka button band hai',
        },
        detail: {
          en: 'Turn ON the battery power button below the inverter to enable backup power.',
          ur: 'Backup ke liye inverter ke neechay DJDC Battery ka button ON karein.',
        },
        fixLabel: { en: 'Turn ON Battery', ur: 'Battery ON Karein' },
        quickFix: { batteryButton: true },
      });
    } else if (state.batteryLevel === 'low') {
      issues.push({
        switchId: 'batteryLevel',
        severity: 'error',
        title: {
          en: 'Battery is Low / Empty and no Solar or KE is available',
          ur: 'Battery khaali hai aur dhoop/KE dono band hain',
        },
        detail: {
          en: 'The inverter shut down to protect the lithium battery from deep discharge. Wait for sunlight or K-Electric to recharge it.',
          ur: 'Battery ki hifazat ke liye inverter band ho gaya hai. Dhoop ya K-Electric aane ka intezar karein.',
        },
      });
    }

    if (state.keAvailable && !state.wifiSwitch) {
      issues.push({
        switchId: 'wifiSwitch',
        severity: 'error',
        title: {
          en: 'KE Grid is ON, but Slot 2 (Wi-Fi Protector) is OFF',
          ur: 'KE aa rahi hai lekin Slot 2 (WIFI) band hai',
        },
        detail: {
          en: 'Switch Slot 2 ON so K-Electric can supply the inverter.',
          ur: 'Slot 2 (WIFI) ON karein taa ke KE inverter ko mil sakay.',
        },
        fixLabel: { en: 'Turn ON Slot 2', ur: 'Slot 2 ON Karein' },
        quickFix: { wifiSwitch: true },
      });
    } else if (state.keAvailable && !state.keBreaker) {
      issues.push({
        switchId: 'keBreaker',
        severity: 'error',
        title: {
          en: 'KE Grid is ON, but Slot 3 (KE Breaker) is OFF',
          ur: 'KE aa rahi hai lekin Slot 3 (KE breaker) band hai',
        },
        detail: {
          en: 'Switch Slot 3 ON so K-Electric can feed the inverter.',
          ur: 'Slot 3 (KE breaker) ON karein taa ke KE inverter tak pohanchay.',
        },
        fixLabel: { en: 'Turn ON Slot 3', ur: 'Slot 3 ON Karein' },
        quickFix: { keBreaker: true },
      });
    }

    if (issues.length === 0) {
      issues.push({
        switchId: null,
        severity: 'error',
        title: {
          en: 'No power source reaching the inverter',
          ur: 'Inverter tak koi bijli nahi pohanch rahi',
        },
        detail: {
          en: 'Turn ON Sunlight (Day), KE Grid, or a Charged Battery to supply the inverter.',
          ur: 'Inverter chalane ke liye Dhoop, KE Grid ya Charge Battery mein se koi ek ON hona zaroori hai.',
        },
      });
    }
  }

  return issues;
}
