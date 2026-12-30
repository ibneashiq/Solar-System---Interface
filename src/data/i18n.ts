import type { HouseSource, Language } from '../types/solar';

export const UI_TEXT = {
  appTitle: {
    en: 'Home Solar System Guide',
    ur: 'Ghar Ka Solar System Guide',
  },
  appSubtitle: {
    en: 'Inverex Veyron II 2.5kW · 4×585W Jinko · DJDC 24V Lithium',
    ur: 'Click karein, bijli ka flow dekhein aur asaani se samjhein',
  },
  envTitle: {
    en: 'Environment',
    ur: 'Mausam / Bijli',
  },
  sunlight: {
    en: 'Sunlight',
    ur: 'Dhoop',
  },
  day: { en: 'Day', ur: 'Din' },
  cloudy: { en: 'Cloudy', ur: 'Baadal' },
  night: { en: 'Night', ur: 'Raat' },
  keGrid: {
    en: 'KE Grid',
    ur: 'K-Electric',
  },
  gridOn: { en: 'ON', ur: 'Aa Rahi Hai' },
  loadShedding: { en: 'Load Shedding', ur: 'Band Hai' },
  batterySim: {
    en: 'Battery',
    ur: 'Battery',
  },
  charged: { en: 'Charged', ur: 'Full Hai' },
  lowEmpty: { en: 'Low / Empty', ur: 'Khaali' },
  presetsTitle: {
    en: 'Quick Troubleshooting & Family Scenarios',
    ur: 'Aasaan Scenarios & Maslay Ka Hal',
  },
  diagnoseBtn: {
    en: 'No Power? Diagnose',
    ur: 'Light Nahi Hai? Check Karein',
  },
  applyAll: {
    en: 'Show Final State',
    ur: 'Seedha Apply Karein',
  },
  practiceMode: {
    en: 'Reset & Let Me Click',
    ur: 'Khud Click Karke Seekhein',
  },
  closeGuide: {
    en: 'Clear Guide',
    ur: 'Guide Band Karein',
  },
  diagramBtn: {
    en: 'Hand-Drawn Diagram',
    ur: 'Asal Naksha',
  },
  coverOpen: {
    en: 'Close Cover',
    ur: 'Cover Band',
  },
  coverClosed: {
    en: 'Open Cover',
    ur: 'Cover Kholein',
  },
  legendTitle: {
    en: 'Wire Color Guide',
    ur: 'Taar Ka Rang',
  },
  legendSolar: { en: 'Solar DC', ur: 'Solar DC' },
  legendKe: { en: 'KE Grid AC', ur: 'KE Bijli AC' },
  legendBattery: { en: 'Battery DC (Charge / Use)', ur: 'Battery DC' },
  legendOutput: { en: 'House AC Power', ur: 'Ghar Ki Bijli' },
  legendDead: { en: 'No Current / OFF', ur: 'Band Line' },
  mobileHint: {
    en: 'Swipe horizontally or zoom to inspect breakers closely on phone',
    ur: 'Mobile par saaf dekhne ke liye daayein-baayein swipe karein',
  },
  fitView: { en: 'Fit', ur: 'Fit' },
  zoomView: { en: 'Zoom', ur: 'Zoom' },
  resetBtn: { en: 'Reset', ur: 'Reset' },
  safetyTitle: { en: 'Safety Warning', ur: 'Ehtiyaat / Safety' },
  controlsLegendTitle: { en: 'What Each Part Means', ur: 'Har Cheez Ka Matlab' },
  photoMissingTitle: {
    en: 'Reference photo not added yet',
    ur: 'Asal photo abhi add nahi hui',
  },
  photoMissingHint: {
    en: 'To show your real photo here, save it at:',
    ur: 'Apni asal photo yahan rakhne ke liye is path par save karein:',
  },
  closeModal: { en: 'Close', ur: 'Band Karein' },
  clickToToggle: {
    en: 'Click any breaker, changeover, or button directly on the panel to test.',
    ur: 'Kisi bhi breaker, changeover ya button par click karke check karein.',
  },
  houseNoPower: { en: 'NO POWER', ur: 'BIJLI BAND HAI' },
  batteryCharging: { en: 'CHARGING', ur: 'CHARGE HO RAHI HAI' },
  batteryDischarging: { en: 'BACKUP ON', ur: 'BACKUP CHAL RAHA HAI' },
  batteryStandby: { en: 'STANDBY', ur: 'STANDBY' },
  batteryOff: { en: 'OFF', ur: 'BAND HAI' },
  batteryLowAlert: { en: 'LOW BATTERY', ur: 'BATTERY KHAALI' },
} as const;

export function getHouseStatusLabel(source: HouseSource, lang: Language): string {
  const labels: Record<HouseSource, { en: string; ur: string }> = {
    solar: { en: 'Powered by Solar', ur: 'Solar Se Chal Raha Hai' },
    solar_battery: { en: 'Solar + Battery', ur: 'Solar + Battery Se ON' },
    solar_ke: { en: 'Solar + KE Inverter', ur: 'Solar + KE Se ON' },
    battery: { en: 'Battery Backup', ur: 'Battery Backup Se ON' },
    ke_inverter: { en: 'KE via Inverter', ur: 'KE (Inverter Se) ON' },
    ke_bypass: { en: 'KE Direct Bypass', ur: 'Seedha KE Bypass ON' },
    none: { en: 'NO POWER', ur: 'GHAR MEIN BIJLI BAND' },
  };
  return labels[source][lang];
}
