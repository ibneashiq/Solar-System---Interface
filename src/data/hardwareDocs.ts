import type { ComponentId } from '../types/solar';

export interface HardwareDoc {
  id: ComponentId;
  imagePath: string;
  expectedFilename: string;
  title: { en: string; ur: string };
  subtitle: { en: string; ur: string };
  description: { en: string; ur: string };
  safetyWarning: { en: string; ur: string };
  items: {
    badge: string;
    color: string;
    label: { en: string; ur: string };
    desc: { en: string; ur: string };
  }[];
}

export const HARDWARE_DOCS: Record<ComponentId, HardwareDoc> = {
  solar: {
    id: 'solar',
    imagePath: '/images/solar.jpg',
    expectedFilename: 'public/images/solar.jpg',
    title: {
      en: 'Rooftop Solar Array (4× 585W Jinko)',
      ur: 'Chhat Ke Solar Panels (4× 585W Jinko)',
    },
    subtitle: {
      en: 'Total Peak Capacity: 2,340W · 6mm DC Cable',
      ur: 'Total Taqat: 2,340W · 6mm DC Taar',
    },
    description: {
      en: 'Four Jinko 585W solar panels on the roof convert sunlight into high-voltage DC power. Red (+) and Black (−) 6mm solar cables run straight down into DB Box Slot 1 (blue DC breaker) and then into the bottom-right MC4 connectors of the Inverex inverter.',
      ur: 'Chhat par lagay 4 Jinko panels dhoop se DC bijli banate hain. Laal (+) aur Kaali (−) 6mm taar seedhi DB Box ke Slot 1 (neela breaker) mein jaati hai aur phir inverter ke neechay right side MC4 plugs mein lagti hai.',
    },
    safetyWarning: {
      en: 'Solar panels STILL produce dangerous DC voltage whenever there is sunlight — even if the inverter is OFF. Always flip Slot 1 (Solar DC Breaker) OFF before touching roof wires.',
      ur: 'Dhoop mein solar panels se HAMESHA current aata hai, chahe inverter band ho. Kisi bhi taar ko chhoone se pehle Slot 1 (neela breaker) band karein.',
    },
    items: [
      {
        badge: 'PV+',
        color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        label: { en: 'Red / Black 6mm DC Cable', ur: 'Laal / Kaali 6mm DC Taar' },
        desc: {
          en: 'UV-resistant DC cables carrying panel energy straight into DB Box Slot 1.',
          ur: 'Dhoop aur barish se mehfooz DC taar jo Slot 1 mein jaati hai.',
        },
      },
      {
        badge: 'MC4',
        color: 'bg-slate-600/30 text-slate-200 border-slate-500/40',
        label: { en: 'Bottom-Right MC4 Connectors', ur: 'Bottom-Right MC4 Plugs' },
        desc: {
          en: 'Weatherproof plugs under the right side of the Inverex inverter.',
          ur: 'Inverter ke neechay right side par lage hue waterproof plugs.',
        },
      },
    ],
  },
  'db-box': {
    id: 'db-box',
    imagePath: '/images/db-box.jpg',
    expectedFilename: 'public/images/db-box.jpg',
    title: {
      en: 'Main Distribution Board (DB Box)',
      ur: 'DB Box (Breakers Aur Changeover)',
    },
    subtitle: {
      en: 'Left Side of Wall · 5 Slots Left-to-Right',
      ur: 'Deewar Ki Left Side · 5 Breakers (Left se Right)',
    },
    description: {
      en: 'White enclosure with a translucent green flip-up cover and a top red K.E indicator light. Every breaker is numbered left to right matching the real wall labels.',
      ur: 'Safed box jis ka hara transparent cover upar uthta hai aur upar laal K.E light hai. Sab breakers par number left se right likhe hue hain.',
    },
    safetyWarning: {
      en: 'Never touch internal wiring inside the DB box. In an inverter emergency, keep dry hands and flip only the grey Slot 4 Changeover handle DOWN to DIRECT (0).',
      ur: 'Box ke andar ki taaron ko kabhi mat chhooyein. Emergency mein sirf khushk haathon se Slot 4 grey handle ko neechay DIRECT (0) par karein.',
    },
    items: [
      {
        badge: 'K.E',
        color: 'bg-red-500/20 text-red-300 border-red-500/40',
        label: { en: 'Top Red K.E Light', ur: 'Upar Laal K.E Light' },
        desc: {
          en: 'Glowing Red = K-Electric supply is available from the street. Off = Load shedding.',
          ur: 'Jalti hui = KE bijli aa rahi hai. Band = Load shedding hai.',
        },
      },
      {
        badge: '1',
        color: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        label: { en: 'Slot 1 — SOLAR (Blue DC MCB)', ur: 'Slot 1 — SOLAR (Neela Breaker)' },
        desc: {
          en: 'Isolates rooftop solar panels from the inverter. Keep UP (ON) daily.',
          ur: 'Solar panels ki bijli rokne/chalane ke liye. Rozana ON (UPAR) rakhein.',
        },
      },
      {
        badge: '2',
        color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        label: { en: 'Slot 2 — WIFI (Voltage Protector)', ur: 'Slot 2 — WIFI (Voltage Protector)' },
        desc: {
          en: 'First entry point for KE power. Shows live voltage (220–240V) and automatically trips if voltage spikes dangerously.',
          ur: 'KE bijli ka pehla darwaza. Voltage dikhata hai aur kam ya tez voltage par system bachata hai.',
        },
      },
      {
        badge: '3',
        color: 'bg-red-500/20 text-red-300 border-red-500/40',
        label: { en: 'Slot 3 — KE (CNC Red MCB)', ur: 'Slot 3 — KE (Laal Breaker)' },
        desc: {
          en: 'Controls K-Electric feeding both the Inverter AC input and the Direct Bypass (0) line.',
          ur: 'Inverter aur Direct Bypass (0) dono ke liye KE bijli control karta hai.',
        },
      },
      {
        badge: '4/0',
        color: 'bg-slate-400/20 text-slate-100 border-slate-400/40',
        label: { en: 'Slot 4 — INVERTER (4) / OFF / DIRECT (0)', ur: 'Slot 4 — Changeover Switch' },
        desc: {
          en: 'UP = Inverter/Solar mode. MIDDLE = Everything OFF. DOWN = Direct KE Bypass (skips inverter).',
          ur: 'UPAR (4) = Inverter/Solar. BEECH = Sab band. NEECHAY (0) = Seedha KE Bypass.',
        },
      },
      {
        badge: '5',
        color: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
        label: { en: 'Slot 5 — OUTPUT / LOAD (Red MCB)', ur: 'Slot 5 — OUTPUT / LOAD Breaker' },
        desc: {
          en: 'Carries AC power out of the inverter up to Slot 4. Turn OFF first during safe shutdown.',
          ur: 'Inverter se nikalti hui bijli ko Slot 4 tak le jaata hai. Safe band karne ke liye sab se pehle ise band karein.',
        },
      },
    ],
  },
  inverter: {
    id: 'inverter',
    imagePath: '/images/inverter.jpg',
    expectedFilename: 'public/images/inverter.jpg',
    title: {
      en: 'Inverex Veyron II 2500-24 Inverter',
      ur: 'Inverex Veyron II 2500-24 Inverter',
    },
    subtitle: {
      en: '2.5kW / 24V Hybrid Solar Inverter (Blue Metal Unit)',
      ur: '2.5kW / 24V Hybrid Inverter (Neela Box)',
    },
    description: {
      en: 'The brain of your solar system. It blends Solar, Battery, and K-Electric automatically to deliver clean AC power to the home and keep your 24V DJDC battery charged.',
      ur: 'Yeh poore system ka dimagh hai. Dhoop, Battery aur K-Electric ko khud manage karke ghar ko saaf AC bijli deta hai aur battery charge karta hai.',
    },
    safetyWarning: {
      en: 'Keep vents clear of dust and curtains. Do not run water heaters, heavy irons, or ACs simultaneously above 2,500W or the inverter may trip with a fault alarm.',
      ur: 'Inverter ke hawa wale holes band mat karein. 2,500W se zyada load (jaise iron + motor + heater ek saath) mat chalayein warna fault alarm aa jayega.',
    },
    items: [
      {
        badge: 'BLUE',
        color: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        label: { en: 'Blue Light Power Button', ur: 'Neela (Blue Light) Button' },
        desc: {
          en: 'Glowing Blue = Inverter AC output is ON. Off = Inverter output is shut down.',
          ur: 'Neeli light ON = Inverter bijli bana raha hai. OFF = Inverter band hai.',
        },
      },
      {
        badge: 'AC/INV',
        color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        label: { en: 'AC / INV Indicator LED', ur: 'AC / INV Light' },
        desc: {
          en: 'Shows inverter is actively supplying steady 230V AC output.',
          ur: 'Batati hai ke inverter 230V AC bijli nikal raha hai.',
        },
      },
      {
        badge: 'CHG',
        color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        label: { en: 'CHG (Charging) LED', ur: 'CHG (Charging) Light' },
        desc: {
          en: 'Lights up when Solar or KE is actively charging the DJDC battery.',
          ur: 'Jab dhoop ya KE se battery charge ho rahi ho to jalti hai.',
        },
      },
      {
        badge: 'FAULT',
        color: 'bg-red-500/20 text-red-300 border-red-500/40',
        label: { en: 'FAULT LED', ur: 'FAULT (Kharabi) Light' },
        desc: {
          en: 'Signals overload, low battery cutoff, or no input source. Switch Slot 4 DOWN to DIRECT (0) if house loses power.',
          ur: 'Overload ya battery khaali hone par jalti hai. Ghar band ho jaye to Slot 4 neechay DIRECT (0) kar dein.',
        },
      },
    ],
  },
  battery: {
    id: 'battery',
    imagePath: '/images/battery.jpg',
    expectedFilename: 'public/images/battery.jpg',
    title: {
      en: 'DJDC (Dongjin Power) 24V Lithium Battery',
      ur: 'DJDC 24V Lithium Battery',
    },
    subtitle: {
      en: 'Wall-Mounted Below Inverter · Red/Black Heavy DC Cables',
      ur: 'Inverter Ke Neechay Deewar Par · Moti Laal/Kaali Taar',
    },
    description: {
      en: 'High-efficiency lithium iron phosphate backup battery with built-in BMS protection. Stores excess daytime solar energy for night use and load shedding.',
      ur: 'Nayi lithium battery jis mein andar BMS hifazat lagi hai. Din ki izafi dhoop jama karke raat ya load shedding mein ghar chalati hai.',
    },
    safetyWarning: {
      en: 'Never place metal objects on top of the orange battery terminal caps. Thick red/black cables carry high DC current.',
      ur: 'Orange terminal caps ke upar koi lohe ki cheez mat rakhein. Moti laal/kaali taar mein tez DC current hota hai.',
    },
    items: [
      {
        badge: 'RUN',
        color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        label: { en: 'RUN Green LED', ur: 'RUN Hari Light' },
        desc: {
          en: 'Battery is powered ON and operating normally.',
          ur: 'Battery ON hai aur bilkul theek kaam kar rahi hai.',
        },
      },
      {
        badge: 'ALM',
        color: 'bg-red-500/20 text-red-300 border-red-500/40',
        label: { en: 'ALM Red Alarm LED', ur: 'ALM Laal Alarm Light' },
        desc: {
          en: 'Flashes when battery is critically low or BMS detects a fault.',
          ur: 'Battery bohat kam hone ya kisi fault par laal light jalti hai.',
        },
      },
      {
        badge: 'SOC',
        color: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        label: { en: '10%–100% Blue LED Bars', ur: '10%–100% Neeli Charge Bars' },
        desc: {
          en: 'Each blue bar equals roughly 10% battery charge remaining.',
          ur: 'Har ek neeli bar taqreeban 10% charge dikhati hai.',
        },
      },
    ],
  },
  'wiring-diagram': {
    id: 'wiring-diagram',
    imagePath: '/images/wiring-diagram.jpg',
    expectedFilename: 'public/images/wiring-diagram.jpg',
    title: {
      en: 'Original Hand-Drawn Wiring Diagram',
      ur: 'Asal Haath Se Bana Hua Naksha',
    },
    subtitle: {
      en: 'Verified Exact Layout From Your Home Installation',
      ur: 'Aap Ke Ghar Ki Asal Wiring Ke Mutabiq',
    },
    description: {
      en: 'This original sketch shows the exact logic programmed into this simulator: Solar (1) feeds the Inverter; K.E. (3) splits to both the Inverter and Direct (0); Inverter (4) outputs to the house; and flipping to Direct (0) sends K.E. straight to the house bypassing the inverter.',
      ur: 'Yeh asal naksha is app ke saath 100% match karta hai: Solar (1) inverter mein jaata hai; K.E. (3) inverter aur Direct (0) dono ko milta hai; Inverter (4) se bijli ghar jaati hai; aur Direct (0) par K.E. seedha ghar chalati hai.',
    },
    safetyWarning: {
      en: 'Keep a printed copy near the DB box so any family member or visiting electrician can understand the bypass path immediately.',
      ur: 'Iski ek copy DB box ke paas lagayein taa ke har family member ya electrician foran samajh sakay.',
    },
    items: [
      {
        badge: '1 → INV',
        color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        label: { en: 'Solar 1 → Inverter', ur: 'Solar 1 → Inverter' },
        desc: { en: 'DC input from rooftop solar panels.', ur: 'Chhat ke panels se DC bijli.' },
      },
      {
        badge: '3 → INV/0',
        color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        label: { en: 'K.E. 3 → Inverter & Direct 0', ur: 'K.E. 3 → Inverter aur Direct 0' },
        desc: { en: 'Grid splits into inverter backup line and direct bypass line.', ur: 'KE do taraf jaati hai: Inverter aur seedha Direct Bypass (0).' },
      },
      {
        badge: '4 / 0 → HOME',
        color: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
        label: { en: 'Inverter 4 / Direct 0 → House', ur: 'Inverter 4 / Direct 0 → Ghar' },
        desc: { en: 'Changeover selects which source feeds the house.', ur: 'Changeover tay karta hai ke ghar kis line par chalega.' },
      },
    ],
  },
};
