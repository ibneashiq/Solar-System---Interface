# Interactive Home Solar System Simulator & Family Troubleshooting Guide

## 1. Project Overview
Build a modern, interactive, visual web application that mirrors a real-world residential hybrid solar power system. The primary goal of this application is to serve as an **interactive visual guide for non-technical family members**, allowing them to click breakers, toggle switches, and press device buttons to see real-time animated electrical current flow, understand how power reaches the house, and safely perform emergency actions (like bypassing the inverter).

---

## 2. Real-World System Hardware Inventory
The UI must visually represent these exact physical components, arranged to match their real-world wall installation:

1. **Solar Array (Roof)**
   - **Specs:** 4x Jinko 585W Solar Panels (Total Peak: 2,340W).
   - **Wiring:** 6mm DC Solar Cable (Red/Black) feeding directly into DB Box Slot 1.
   - **Simulation Control:** Include a toggle/slider for **Sunlight (Day / Cloudy / Night)** so users can test solar generation.

2. **Distribution Board (DB Box) — Left Side of Wall**
   - **Enclosure:** White box with a translucent green flip-up cover (optional toggle to open/close, default open for easy clicking) and a top **KE Indicator Light** (Red LED that glows when K-Electric grid power is available).
   - **5 DIN-Rail Components (Strictly Left to Right):**
     - **Slot 1 — `SOLAR` (Label: `1`):** 2-Pole DC MCB Breaker (Blue toggle). Isolates solar panels from the inverter.
     - **Slot 2 — `WIFI` (Label: `2`):** Smart Wi-Fi Voltage Protector / Energy Meter with digital screen (displays Voltage e.g., `225V` and Amps). First point of entry for K-Electric (KE) grid power. Can be toggled ON/OFF.
     - **Slot 3 — `KE` (Label: `3`):** 2-Pole AC MCB Breaker (CNC brand, Red toggle). Controls K-Electric grid power feeding into the Inverter AC Input and the Bypass line.
     - **Slot 4 — `INVERTER / DIRECT` (Label: `4` Top / `0` Bottom):** 3-Position Manual Changeover Switch (CNC brand, Grey/White toggle):
       - **UP (`INVERTER` / `4`):** House runs on Inverter power (Solar + Battery + KE backup).
       - **MIDDLE (`OFF`):** House power is completely disconnected.
       - **DOWN (`DIRECT` / `0`):** House bypasses the Inverter and runs directly on K-Electric (KE) grid power.
     - **Slot 5 — `OUTPUT / LOAD` (Label: `5`):** 2-Pole AC MCB Breaker (CNC brand, Red toggle). Controls AC power output from the Inverter to the Changeover Switch / House.

3. **Hybrid Inverter — Right Side of Wall (Above Battery)**
   - **Model:** **Inverex Veyron II 2500-24** (Blue metal chassis).
   - **Visual Elements:**
     - Top LCD screen showing live status (Input Source, Battery %, Load Watts).
     - Status LEDs (`AC/INV`, `CHG`, `FAULT`).
     - **Main Power Button (Interactive):** Circular button with a glowing **Blue Light Ring**.
       - *Blue Light ON:* Inverter is active and supplying AC power.
       - *Blue Light OFF:* Inverter is turned off (no AC output).
     - Bottom Ports: AC conduits (left, going to DB Box), Thick Red/Black Battery cables (center, going down to Battery), MC4 Solar PV connectors (right, coming from DB Box Slot 1).

4. **Lithium Battery — Below Inverter**
   - **Model:** **DJDC (Dongjin Power)** wall-mounted Lithium Battery (White chassis with black vertical center panel).
   - **Visual Elements:**
     - `RUN` (Green) and `ALM` (Red) indicator LEDs.
     - Vertical **State of Charge (SOC) Blue LED Bar** (`10%` to `100%` in 10% increments).
     - **Power Button (Interactive):** ON/OFF toggle for the battery.
     - Top Terminals: Thick Red (+) and Black (-) DC cables connected to the Inverter.

5. **K-Electric (KE Grid) & House Load**
   - **KE Grid Source:** External utility pole/icon with an interactive toggle (**KE Grid Available / Load Shedding**) to simulate Karachi power outages.
   - **House Load:** Visual house icon on the right with windows that **light up warm yellow** when receiving power, and turn dark when power is lost.

---

## 3. Electrical Wiring & Current Flow Logic

The application must compute live electrical states based on all switch positions and animate current flow along SVG wires.

### Wire Color Coding & Animation
Use animated SVG `<path>` elements with `stroke-dasharray` and CSS keyframe `stroke-dashoffset` animations. When a circuit is broken (breaker OFF or source unavailable), the animation **stops immediately** and the wire dims.
- **Solar DC Wire:** Amber/Gold (`#F59E0B`)
- **KE Grid AC Wire:** Red/Orange (`#EF4444`)
- **Battery DC Wire:** Cyan/Blue (`#3B82F6`) — *Bidirectional!* Animates **downward** when charging, **upward** when discharging to the inverter.
- **Inverter AC Output / House Wire:** Emerald Green (`#10B981`)

### Exact Circuit Truth Table
1. **KE Grid Availability (`keAvailable`):**
   - Controls the Red `K.E` indicator light on top of the DB Box.
   - Feeds into **Slot 2 (`WIFI`)**.
2. **KE to DB Box (`keAfterWifi`):**
   - Active if `keAvailable === true` AND `wifiSwitch === ON`.
   - Feeds into **Slot 3 (`KE`)**.
3. **KE to Inverter & Bypass (`keActive`):**
   - Active if `keAfterWifi === true` AND `keBreaker (Slot 3) === ON`.
   - Splits into two paths:
     - Path A: Feeds **Inverter AC Input**.
     - Path B: Feeds **Slot 4 Changeover (`DIRECT` / Down terminal)**.
4. **Solar to Inverter (`solarActive`):**
   - Active if `sunlight > 0` AND `solarBreaker (Slot 1) === ON`.
   - Feeds **Inverter PV Input**.
5. **Battery Connection (`batteryActive`):**
   - Active if `batteryButton === ON`.
   - Connects bidirectionally to **Inverter Battery Input**.
   - *Charging State:* Animates Inverter -> Battery if (`solarActive` OR `keActive`) AND `batteryActive`.
   - *Discharging State:* Animates Battery -> Inverter if `inverterButton === ON` AND `batteryActive` AND NOT (`solarActive` sufficient) AND NOT `keActive`.
6. **Inverter AC Output (`inverterSupplying`):**
   - Active if `inverterButton (Blue Light) === ON` AND (`solarActive` OR `batteryActive` OR `keActive`).
   - Feeds into **Slot 5 (`Breaker 5`)**.
7. **Inverter to Changeover (`inverterAfterBreaker5`):**
   - Active if `inverterSupplying === true` AND `outputBreaker (Slot 5) === ON`.
   - Feeds **Slot 4 Changeover (`INVERTER` / Up terminal)**.
8. **House Power (`housePowered`):**
   - If **Slot 4 Changeover** is **UP (`INVERTER`)**: Powered if `inverterAfterBreaker5 === true`. (Source: *Solar/Inverter*).
   - If **Slot 4 Changeover** is **MIDDLE (`OFF`)**: House has **NO POWER**.
   - If **Slot 4 Changeover** is **DOWN (`DIRECT`)**: Powered if `keActive === true`. (Source: *KE Direct Bypass*).

---

## 4. User Interface & UX Requirements

### Layout
- **Top Control Bar:**
  - Environment Simulators: Toggle **Sun (Day/Night)** and **KE Grid (ON/Load Shedding)**.
  - **Family Troubleshooting Presets (Guided Mode):** Quick buttons that either animate/highlight the exact steps or show a step-by-step checklist:
    1. *"Normal Solar Mode"* (All breakers ON, Changeover UP, Inverter & Battery ON).
    2. *"Emergency Bypass (Inverter Issue)"* (Highlights flipping Slot 4 Changeover DOWN to `DIRECT` and turning Inverter OFF so the house stays powered on KE).
    3. *"Complete Safe Shutdown"* (Step-by-step order: Turn off Load/Slot 5 -> Turn off Inverter Blue Button -> Turn off Solar Slot 1 -> Turn off KE Slot 3 -> Turn off Battery).
    4. *"No Power in House? Diagnose"* (Dynamically inspects current switch states and tells the user in plain English what is turned off, e.g., *"Your KE Breaker (Slot 3) is OFF"* or *"The Inverter Blue Button is OFF"*).

- **Main Interactive Canvas:**
  - Responsive, clean schematic mirroring the physical wall:
    - **Top Left:** 4x Jinko Solar Panels icon + KE Grid Pole icon.
    - **Center Left:** Detailed **DB Box** with clickable breakers (`1` Solar, `2` Wi-Fi, `3` KE, `4/0` Changeover 3-way switch, `5` Output) and top `K.E` Red Indicator Light.
    - **Center Right:** Detailed **Inverex Veyron II 2500-24** Inverter with live mini-LCD and clickable **Blue Power Button**.
    - **Bottom Right:** Detailed **DJDC Battery** with glowing blue SOC bars and clickable **ON/OFF Button**.
    - **Far Right:** **House** illustration showing live power status (e.g., `"Powered by Solar/Inverter"`, `"Powered by KE Direct (Bypass)"`, or `"NO POWER"`).

- **Interactive Tooltips / Info Drawer:**
  - Hovering or clicking an `(i)` icon on any component displays a simple, family-friendly explanation in plain English (e.g., *"Slot 4 Changeover: Flip UP for Solar/Inverter. Flip DOWN to bypass the inverter and use KE directly if the inverter shows a fault."*).

---

## 5. Technical Stack & Implementation Guidelines
- **Framework:** React (Vite) + Tailwind CSS.
- **Icons:** `lucide-react`.
- **Graphics & Wires:** Custom responsive SVG layer overlaid or integrated with CSS Grid/Flexbox so wires connect cleanly between exact component terminals.
- **Animations:** Smooth CSS `@keyframes` for flowing current dashes, subtle glowing drop-shadows on active LEDs (Inverter blue ring, KE red indicator, Battery SOC bars), and tactile click animations on MCB breaker toggles.
- **Design Aesthetic:** Clean, high-contrast dark or slate-gray industrial dashboard theme so the glowing animated wires (Gold, Red, Cyan, Green) and LEDs stand out clearly for family members on both desktop and mobile/tablet screens.
- **Deployment Ready:** Zero backend required; purely client-side static build ready for Vercel, Netlify, or GitHub Pages.