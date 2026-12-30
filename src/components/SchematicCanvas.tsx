import { useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import type {
  ChangeoverMode,
  ComponentId,
  ComputedCircuit,
  Language,
  SwitchId,
  SystemState,
} from '../types/solar';
import { getHouseStatusLabel, UI_TEXT } from '../data/i18n';

interface SchematicCanvasProps {
  state: SystemState;
  circuit: ComputedCircuit;
  lang: Language;
  highlights: Set<SwitchId>;
  onToggleSolarBreaker: () => void;
  onToggleWifiSwitch: () => void;
  onToggleKeBreaker: () => void;
  onSetChangeover: (mode: ChangeoverMode) => void;
  onToggleOutputBreaker: () => void;
  onToggleInverterButton: () => void;
  onToggleBatteryButton: () => void;
  onToggleDbCover: () => void;
  onOpenModal: (id: ComponentId) => void;
}

const DEAD = '#334155';
const SOLAR_COLOR = '#f59e0b';
const KE_COLOR = '#22d3ee';
const BATT_COLOR = '#10b981';
const OUT_COLOR = '#f8fafc';
const OUT_GLOW = '#a78bfa';

function Wire({
  d,
  active,
  color,
  glowColor,
  width = 4.5,
  reverse = false,
  speed = 'normal',
}: {
  d: string;
  active: boolean;
  color: string;
  glowColor?: string;
  width?: number;
  reverse?: boolean;
  speed?: 'normal' | 'fast' | 'slow';
}) {
  const animClass = !active
    ? ''
    : reverse
      ? 'wire-flow-reverse'
      : speed === 'fast'
        ? 'wire-flow-fast'
        : speed === 'slow'
          ? 'wire-flow-slow'
          : 'wire-flow';

  return (
    <g>
      {/* Subtle outer conduit glow when live */}
      {active && (
        <path
          d={d}
          fill="none"
          stroke={glowColor ?? color}
          strokeWidth={width + 5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.28}
        />
      )}
      {/* Base solid wire */}
      <path
        d={d}
        fill="none"
        stroke={active ? (glowColor ?? color) : DEAD}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active ? 0.52 : 0.72}
      />
      {/* Animated directional current dash */}
      {active && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={Math.max(2.5, width - 1)}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animClass}
        />
      )}
    </g>
  );
}

function InfoBadge({
  x,
  y,
  label,
  onClick,
  dark = false,
}: {
  x: number;
  y: number;
  label: string;
  onClick: () => void;
  dark?: boolean;
}) {
  return (
    <g
      className="svg-control"
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      transform={`translate(${x}, ${y})`}
    >
      <circle
        r="12"
        fill={dark ? '#0f172a' : '#1e293b'}
        stroke="#38bdf8"
        strokeWidth="1.5"
        opacity="0.95"
      />
      {/* Minimal camera icon */}
      <rect x="-5.5" y="-3.2" width="11" height="7.5" rx="1.6" fill="none" stroke="#bae6fd" strokeWidth="1.3" />
      <circle cx="0" cy="0.5" r="2.1" fill="none" stroke="#bae6fd" strokeWidth="1.2" />
      <path d="M-2.8 -3.2 L-1.8 -5 L1.8 -5 L2.8 -3.2" fill="none" stroke="#bae6fd" strokeWidth="1.2" />
    </g>
  );
}

function HighlightRing({
  x,
  y,
  w,
  h,
  rx = 8,
  active,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  active: boolean;
}) {
  if (!active) return null;
  return (
    <rect
      x={x - 5}
      y={y - 5}
      width={w + 10}
      height={h + 10}
      rx={rx + 3}
      fill="none"
      stroke="#fbbf24"
      strokeWidth="3"
      strokeDasharray="7 4"
      className="guide-highlight pointer-events-none"
    />
  );
}

export function SchematicCanvas({
  state,
  circuit,
  lang,
  highlights,
  onToggleSolarBreaker,
  onToggleWifiSwitch,
  onToggleKeBreaker,
  onSetChangeover,
  onToggleOutputBreaker,
  onToggleInverterButton,
  onToggleBatteryButton,
  onToggleDbCover,
  onOpenModal,
}: SchematicCanvasProps) {
  const [mobileZoomed, setMobileZoomed] = useState(false);

  const isHouseBypass = circuit.housePowered && circuit.bypassActive;
  const houseWireColor = isHouseBypass ? KE_COLOR : OUT_COLOR;
  const houseWireGlow = isHouseBypass ? KE_COLOR : OUT_GLOW;

  // Battery SOC bar count (1..10)
  const litBars = circuit.batteryConnected ? Math.max(1, Math.round(circuit.batterySoc / 10)) : 0;

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-3 sm:px-6" aria-label="Interactive Solar System Schematic">
      {/* Compact bar above schematic */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-400">{UI_TEXT.clickToToggle[lang]}</p>
        <div className="flex items-center gap-2 sm:hidden">
          <span className="text-[11px] text-slate-400">{mobileZoomed ? UI_TEXT.mobileHint[lang] : ''}</span>
          <button
            type="button"
            onClick={() => setMobileZoomed((z) => !z)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200"
          >
            {mobileZoomed ? (
              <>
                <ZoomOut className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                {UI_TEXT.fitView[lang]}
              </>
            ) : (
              <>
                <ZoomIn className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                {UI_TEXT.zoomView[lang]}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Responsive Panel */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/90 p-2 shadow-2xl shadow-black/40 sm:p-4">
        <svg
          viewBox="0 0 1120 645"
          className={`block h-auto select-none ${mobileZoomed ? 'w-[960px] max-w-none' : 'w-full'}`}
          role="img"
          aria-label="Interactive wiring schematic connecting Jinko solar panels, KE grid, 5-slot DB box, Inverex Veyron II inverter, DJDC 24V battery, and home load"
        >
          <defs>
            <linearGradient id="inverterChassis" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="55%" stopColor="#172d6e" />
              <stop offset="100%" stopColor="#0f204e" />
            </linearGradient>
            <linearGradient id="dbEnclosure" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#eef2f6" />
              <stop offset="100%" stopColor="#d5dde6" />
            </linearGradient>
            <linearGradient id="batteryBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="lcdGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#113b3a" />
              <stop offset="100%" stopColor="#0a2425" />
            </linearGradient>
            <linearGradient id="houseGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <filter id="glowStrong" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle wall mounting plate background */}
          <rect x="14" y="10" width="1092" height="625" rx="20" fill="#0b1120" stroke="#1e293b" strokeWidth="1.5" />
          {/* Cable trunking strip like the real wall */}
          <rect x="28" y="492" width="760" height="14" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />

          {/* =====================================================
              WIRES LAYER (Drawn underneath hardware chassis edges)
             ===================================================== */}

          {/* 1. Solar Array -> Slot 1 Top (Amber/Gold DC) */}
          <Wire
            d="M 92 132 L 92 268"
            active={state.sunlight !== 'night'}
            color={SOLAR_COLOR}
            speed={state.sunlight === 'cloudy' ? 'slow' : 'normal'}
          />

          {/* 2. Slot 1 Bottom -> Lower DC Trunking -> Inverter Right MC4 PV Port (Amber/Gold DC) */}
          <Wire
            d="M 92 408 L 92 522 L 774 522 L 774 366"
            active={circuit.solarActive}
            color={SOLAR_COLOR}
            speed={state.sunlight === 'cloudy' ? 'slow' : 'normal'}
          />
          {circuit.solarActive && (
            <text x="415" y="538" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              SOLAR DC · {circuit.solarWatts}W →
            </text>
          )}

          {/* 3. KE Utility Pole -> DB Box K.E Indicator & Slot 2 (WIFI) Top (Cyan/Blue AC) */}
          <Wire
            d="M 313 132 L 313 160 L 181 160 L 181 268"
            active={state.keAvailable}
            color={KE_COLOR}
          />
          {/* Small feed tap to Top Red K.E Light */}
          <Wire
            d="M 232 160 L 232 206"
            active={state.keAvailable}
            color="#f87171"
            glowColor="#ef4444"
            width={3}
          />

          {/* 4. Slot 2 (WIFI) Bottom -> Slot 3 (KE) Bottom-Left (keAfterWifi) — routed in dark bus tray below breakers */}
          <Wire
            d="M 181 408 L 181 416 L 256 416 L 256 408"
            active={circuit.keAfterWifi}
            color={KE_COLOR}
            width={4}
          />

          {/* 5. Slot 3 (KE) Bottom-Right -> Split Junction (359, 424) ->
                 Path A: Inverter Bottom-Left AC IN (576, 366)
                 Path B: Slot 4 Changeover BOTTOM (DIRECT 0) (359, 408) */}
          <Wire
            d="M 284 408 L 284 424 L 359 424 L 576 424 L 576 366"
            active={circuit.keActive}
            color={KE_COLOR}
            width={4.5}
          />
          <Wire
            d="M 359 424 L 359 408"
            active={circuit.keActive}
            color={KE_COLOR}
            width={4.5}
          />
          {/* Split node dot */}
          <circle
            cx="359"
            cy="424"
            r="5"
            fill={circuit.keActive ? KE_COLOR : '#475569'}
            stroke="#0f172a"
            strokeWidth="2"
          />

          {/* 6. Inverter Bottom-Left AC OUT (608, 366) -> Slot 5 (OUTPUT) Bottom (448, 408) */}
          <Wire
            d="M 608 366 L 608 414 L 448 414 L 448 408"
            active={circuit.inverterSupplying}
            color={OUT_COLOR}
            glowColor={OUT_GLOW}
            width={4.5}
          />

          {/* 7. Slot 5 (OUTPUT) Top (448, 268) -> Top Rail -> Slot 4 UP (INVERTER 4) (359, 268) */}
          <Wire
            d="M 448 268 L 448 246 L 359 246 L 359 268"
            active={circuit.inverterAfterBreaker5}
            color={OUT_COLOR}
            glowColor={OUT_GLOW}
            width={4.5}
          />

          {/* 8. Battery DC Cables (BIDIRECTIONAL Emerald/Green):
                 Red (+) x=664, Black (-) x=704 between Inverter (366) & DJDC Battery (430) */}
          <Wire
            d="M 664 366 L 664 430"
            active={circuit.batteryMode === 'charging' || circuit.batteryMode === 'discharging'}
            color={BATT_COLOR}
            width={6.5}
            reverse={circuit.batteryMode === 'discharging'}
            speed="fast"
          />
          <Wire
            d="M 704 366 L 704 430"
            active={circuit.batteryMode === 'charging' || circuit.batteryMode === 'discharging'}
            color={BATT_COLOR}
            width={6.5}
            reverse={circuit.batteryMode === 'discharging'}
            speed="fast"
          />
          {/* Battery flow direction pill */}
          <g transform="translate(684, 398)">
            <rect
              x="-52"
              y="-11"
              width="104"
              height="22"
              rx="11"
              fill="#0b1120"
              stroke={
                circuit.batteryMode === 'charging' || circuit.batteryMode === 'discharging'
                  ? BATT_COLOR
                  : circuit.batteryAlarm
                    ? '#ef4444'
                    : '#334155'
              }
              strokeWidth="1.5"
            />
            <text
              y="4"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              fill={
                circuit.batteryMode === 'charging'
                  ? '#6ee7b7'
                  : circuit.batteryMode === 'discharging'
                    ? '#34d399'
                    : circuit.batteryAlarm
                      ? '#fca5a5'
                      : '#94a3b8'
              }
            >
              {circuit.batteryMode === 'charging'
                ? '↓ CHARGING'
                : circuit.batteryMode === 'discharging'
                  ? '↑ DISCHARGE'
                  : circuit.batteryAlarm
                    ? 'LOW BATT'
                    : circuit.batteryConnected
                      ? 'STANDBY'
                      : 'BATT OFF'}
            </text>
          </g>

          {/* 9. Slot 4 Changeover Output -> Clean Top Corridor -> House Load */}
          <Wire
            d="M 398 338 L 404 338 L 404 166 L 424 166 L 424 64 L 994 64 L 994 182"
            active={circuit.housePowered}
            color={houseWireColor}
            glowColor={houseWireGlow}
            width={5.5}
          />
          {/* House Output Conduit Badge */}
          <g transform="translate(690, 64)">
            <rect
              x="-94"
              y="-13"
              width="188"
              height="26"
              rx="13"
              fill="#0b1120"
              stroke={circuit.housePowered ? houseWireGlow : '#334155'}
              strokeWidth="1.5"
            />
            <text
              y="4"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              fill={circuit.housePowered ? (isHouseBypass ? '#67e8f9' : '#f1f5f9') : '#64748b'}
            >
              {circuit.housePowered
                ? isHouseBypass
                  ? 'KE DIRECT BYPASS → HOUSE'
                  : `AC TO HOUSE · ${circuit.loadWatts}W →`
                : 'HOUSE LINE · NO POWER'}
            </text>
          </g>

          {/* =====================================================
              1. ROOFTOP SOLAR ARRAY (4× 585W Jinko)
             ===================================================== */}
          <g transform="translate(28, 22)">
            <rect
              width="182"
              height="110"
              rx="14"
              fill="#0f172a"
              stroke={state.sunlight !== 'night' ? '#f59e0b' : '#334155'}
              strokeWidth={state.sunlight !== 'night' ? '2' : '1.5'}
            />
            <text x="14" y="23" fill="#f8fafc" fontSize="11.5" fontWeight="700">
              4× 585W JINKO
            </text>
            <text
              x="14"
              y="37"
              fill={state.sunlight !== 'night' ? '#fbbf24' : '#64748b'}
              fontSize="10"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {state.sunlight === 'day'
                ? `${circuit.solarGeneratedWatts}W · DAY`
                : state.sunlight === 'cloudy'
                  ? `${circuit.solarGeneratedWatts}W · CLOUDY`
                  : '0W · NIGHT'}
            </text>

            {/* 4 Solar panels mini grid */}
            {[0, 1, 2, 3].map((idx) => (
              <g key={idx} transform={`translate(${14 + idx * 39}, 48)`}>
                <rect
                  width="34"
                  height="44"
                  rx="3"
                  fill={state.sunlight === 'day' ? '#173c63' : state.sunlight === 'cloudy' ? '#162d47' : '#0f1b2d'}
                  stroke={state.sunlight !== 'night' ? '#38bdf8' : '#334155'}
                  strokeWidth="1.2"
                />
                <line x1="17" y1="0" x2="17" y2="44" stroke="#38bdf8" strokeOpacity={state.sunlight !== 'night' ? 0.5 : 0.18} />
                <line x1="0" y1="15" x2="34" y2="15" stroke="#38bdf8" strokeOpacity={state.sunlight !== 'night' ? 0.5 : 0.18} />
                <line x1="0" y1="29" x2="34" y2="29" stroke="#38bdf8" strokeOpacity={state.sunlight !== 'night' ? 0.5 : 0.18} />
              </g>
            ))}

            <text x="64" y="104" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              6mm DC
            </text>
            <InfoBadge x={162} y={20} label="Inspect rooftop solar panels" onClick={() => onOpenModal('solar')} />
          </g>

          {/* =====================================================
              2. K-ELECTRIC UTILITY GRID POLE
             ===================================================== */}
          <g transform="translate(230, 22)">
            <rect
              width="164"
              height="110"
              rx="14"
              fill="#0f172a"
              stroke={state.keAvailable ? KE_COLOR : '#475569'}
              strokeWidth={state.keAvailable ? '2' : '1.5'}
            />
            <text x="14" y="23" fill="#f8fafc" fontSize="11.5" fontWeight="700">
              K-ELECTRIC
            </text>
            <text
              x="14"
              y="37"
              fill={state.keAvailable ? '#22d3ee' : '#fb7185'}
              fontSize="10"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {state.keAvailable ? 'GRID ON · 226V' : 'LOAD SHEDDING'}
            </text>

            {/* Minimal utility tower SVG */}
            <g transform="translate(64, 46)" stroke={state.keAvailable ? '#22d3ee' : '#475569'} strokeWidth="2.2" fill="none">
              <line x1="18" y1="4" x2="4" y2="54" />
              <line x1="18" y1="4" x2="32" y2="54" />
              <line x1="2" y1="16" x2="34" y2="16" />
              <line x1="6" y1="30" x2="30" y2="30" />
              <line x1="10" y1="42" x2="26" y2="42" />
              <circle cx="2" cy="16" r="2.2" fill={state.keAvailable ? '#22d3ee' : '#475569'} />
              <circle cx="34" cy="16" r="2.2" fill={state.keAvailable ? '#22d3ee' : '#475569'} />
            </g>
            {/* Status pill */}
            <circle cx="144" cy="24" r="6" fill={state.keAvailable ? '#22d3ee' : '#ef4444'} />
          </g>

          {/* =====================================================
              3. WHITE DB BOX (Exact Real Wall Layout, Slots 1–5)
             ===================================================== */}
          <g>
            {/* Outer white plastic DB enclosure */}
            <rect
              x="28"
              y="194"
              width="462"
              height="286"
              rx="18"
              fill="url(#dbEnclosure)"
              stroke="#94a3b8"
              strokeWidth="2.5"
            />
            {/* Inner recessed mounting area (includes dark wiring trough y=408..430) */}
            <rect x="44" y="256" width="430" height="174" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />

            {/* Top Panel Title + Lamps matching real DB Box */}
            <text x="50" y="224" fill="#0f172a" fontSize="12" fontWeight="800">
              DB BOX
            </text>
            <text x="50" y="238" fill="#475569" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              LEFT → RIGHT
            </text>

            {/* Decorative Pilot Lamps matching real video (Red, Yellow, Red K.E) */}
            <circle cx="144" cy="222" r="9.5" fill="#991b1b" stroke="#475569" strokeWidth="1.5" opacity="0.55" />
            <circle cx="182" cy="222" r="9.5" fill="#ca8a04" stroke="#475569" strokeWidth="1.5" opacity="0.65" />

            {/* ACTIVE Red K.E Indicator Light */}
            <g transform="translate(232, 222)">
              {circuit.keIndicatorLight && (
                <circle r="16" fill="#ef4444" opacity="0.38" filter="url(#glowStrong)" />
              )}
              <circle
                r="11"
                fill={circuit.keIndicatorLight ? '#ef4444' : '#471515'}
                stroke="#334155"
                strokeWidth="2"
              />
              {circuit.keIndicatorLight && (
                <circle cx="-3" cy="-3" r="3" fill="#fecaca" opacity="0.85" />
              )}
              <text
                x="17"
                y="4"
                fill={circuit.keIndicatorLight ? '#b91c1c' : '#475569'}
                fontSize="11.5"
                fontWeight="900"
                fontFamily="JetBrains Mono, monospace"
              >
                K.E
              </text>
            </g>

            {/* Flip-up Green Cover toggle button */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-label={state.dbCoverOpen ? 'Close DB box green cover' : 'Open DB box green cover'}
              onClick={onToggleDbCover}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleDbCover();
                }
              }}
              transform="translate(298, 209)"
            >
              <rect
                width="82"
                height="24"
                rx="6"
                fill={state.dbCoverOpen ? '#0f766e' : '#059669'}
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <text x="41" y="15.5" textAnchor="middle" fill="#f0fdfa" fontSize="9.5" fontWeight="700">
                {state.dbCoverOpen ? UI_TEXT.coverOpen[lang] : UI_TEXT.coverClosed[lang]}
              </text>
            </g>

            {/* Info/Camera button on DB Box */}
            <InfoBadge x={464} y={221} label="Inspect DB Box photo and breaker guide" onClick={() => onOpenModal('db-box')} />

            {/* White bottom label strip matching hand-labeled tape in real photo (below wire trough) */}
            <rect x="46" y="434" width="426" height="38" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />

            {/* Internal live bus overlays inside dark DB box trough (zero overlap with labels!) */}
            <Wire
              d="M 181 408 L 181 416 L 256 416 L 256 408"
              active={circuit.keAfterWifi}
              color={KE_COLOR}
              width={3.5}
            />
            <Wire
              d="M 284 408 L 284 424 L 359 424 L 359 408"
              active={circuit.keActive}
              color={KE_COLOR}
              width={3.5}
            />
            <circle
              cx="359"
              cy="424"
              r="4"
              fill={circuit.keActive ? KE_COLOR : '#475569'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <Wire
              d="M 359 424 L 474 424"
              active={circuit.keActive}
              color={KE_COLOR}
              width={3.5}
            />
            <Wire
              d="M 448 408 L 448 414 L 474 414"
              active={circuit.inverterSupplying}
              color={OUT_COLOR}
              glowColor={OUT_GLOW}
              width={3.5}
            />
            {/* Visible House Output riser leaving Slot 4 Changeover straight up through clean gap */}
            <Wire
              d="M 398 338 L 404 338 L 404 194"
              active={circuit.housePowered}
              color={houseWireColor}
              glowColor={houseWireGlow}
              width={4.5}
            />
            {/* Visible Slot 5 -> Slot 4 top jumper inside dark DB rail */}
            <Wire
              d="M 448 268 L 448 259 L 359 259 L 359 268"
              active={circuit.inverterAfterBreaker5}
              color={OUT_COLOR}
              glowColor={OUT_GLOW}
              width={3.5}
            />

            {/* ---------- SLOT 1: SOLAR (Blue 2-Pole DC MCB) ---------- */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={state.solarBreaker}
              aria-label={`Slot 1 Solar DC Breaker: ${state.solarBreaker ? 'ON' : 'OFF'}`}
              onClick={onToggleSolarBreaker}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleSolarBreaker();
                }
              }}
            >
              <HighlightRing x={53} y={268} w={78} h={140} active={highlights.has('solarBreaker')} />
              <rect x="53" y="268" width="78" height="140" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x="53" y="268" width="78" height="22" rx="5" fill="#1d4ed8" />
              <text x="92" y="283" textAnchor="middle" fill="#eff6ff" fontSize="9.5" fontWeight="800">
                DC MCB
              </text>
              {/* Toggle recess */}
              <rect x="67" y="306" width="50" height="62" rx="5" fill="#334155" />
              {/* Blue 2-pole toggle handle */}
              <rect
                x="71"
                y={state.solarBreaker ? 310 : 340}
                width="42"
                height="24"
                rx="4"
                fill={state.solarBreaker ? '#2563eb' : '#64748b'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {/* Status indicator strip */}
              <rect
                x="71"
                y="376"
                width="42"
                height="16"
                rx="3"
                fill={state.solarBreaker ? '#059669' : '#b91c1c'}
              />
              <text x="92" y="388" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">
                {state.solarBreaker ? 'ON' : 'OFF'}
              </text>
              {/* Label below */}
              <text x="92" y="450" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="900">
                SOLAR
              </text>
              <text x="92" y="465" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                1
              </text>
            </g>

            {/* ---------- SLOT 2: WIFI Voltage Protector ---------- */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={state.wifiSwitch}
              aria-label={`Slot 2 Wi-Fi Voltage Protector: ${state.wifiSwitch ? 'ON' : 'OFF'}, ${circuit.wifiVoltage} volts`}
              onClick={onToggleWifiSwitch}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleWifiSwitch();
                }
              }}
            >
              <HighlightRing x={142} y={268} w={78} h={140} active={highlights.has('wifiSwitch')} />
              <rect x="142" y="268" width="78" height="140" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x="142" y="268" width="78" height="20" rx="5" fill="#475569" />
              <text x="181" y="282" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontWeight="700">
                VOLT PROT
              </text>
              {/* Digital screen */}
              <rect x="150" y="294" width="62" height="44" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
              <text
                x="181"
                y="314"
                textAnchor="middle"
                fill={state.keAvailable ? '#22d3ee' : '#64748b'}
                fontSize="14"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
              >
                {circuit.wifiVoltage}V
              </text>
              <text
                x="181"
                y="330"
                textAnchor="middle"
                fill={circuit.keAfterWifi ? '#a7f3d0' : '#94a3b8'}
                fontSize="9"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {circuit.keActive ? `${circuit.wifiAmps}A` : state.wifiSwitch ? 'WAIT' : 'CUT'}
              </text>
              {/* Tactile power button */}
              <circle
                cx="181"
                cy="362"
                r="14"
                fill={state.wifiSwitch ? '#0e7490' : '#334155'}
                stroke={state.wifiSwitch ? '#22d3ee' : '#64748b'}
                strokeWidth="2"
              />
              <text x="181" y="365.5" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="800">
                {state.wifiSwitch ? 'ON' : 'OFF'}
              </text>
              {/* Indicator line */}
              <rect
                x="160"
                y="383"
                width="42"
                height="13"
                rx="3"
                fill={state.wifiSwitch ? '#059669' : '#b91c1c'}
              />
              <text x="181" y="393" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="800">
                {state.wifiSwitch ? 'PASS' : 'OFF'}
              </text>
              <text x="181" y="450" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="900">
                WIFI
              </text>
              <text x="181" y="465" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                2
              </text>
            </g>

            {/* ---------- SLOT 3: KE (CNC Red 2-Pole AC MCB) ---------- */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={state.keBreaker}
              aria-label={`Slot 3 KE Breaker: ${state.keBreaker ? 'ON' : 'OFF'}`}
              onClick={onToggleKeBreaker}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleKeBreaker();
                }
              }}
            >
              <HighlightRing x={231} y={268} w={78} h={140} active={highlights.has('keBreaker')} />
              <rect x="231" y="268" width="78" height="140" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x="231" y="268" width="78" height="22" rx="5" fill="#dc2626" />
              <text x="270" y="283" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">
                CNC
              </text>
              <rect x="245" y="306" width="50" height="62" rx="5" fill="#334155" />
              <rect
                x="249"
                y={state.keBreaker ? 310 : 340}
                width="42"
                height="24"
                rx="4"
                fill={state.keBreaker ? '#dc2626' : '#64748b'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <rect
                x="249"
                y="376"
                width="42"
                height="16"
                rx="3"
                fill={state.keBreaker ? '#059669' : '#b91c1c'}
              />
              <text x="270" y="388" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">
                {state.keBreaker ? 'ON' : 'OFF'}
              </text>
              <text x="270" y="450" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="900">
                KE
              </text>
              <text x="270" y="465" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                3
              </text>
            </g>

            {/* ---------- SLOT 4: 3-Position Changeover (INVERTER 4 / OFF / DIRECT 0) ---------- */}
            <g>
              <HighlightRing x={320} y={268} w={78} h={140} active={highlights.has('changeover')} />
              <rect x="320" y="268" width="78" height="140" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x="320" y="268" width="78" height="20" rx="5" fill="#475569" />
              <text x="359" y="282" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontWeight="800">
                CNC · 4/0
              </text>

              {/* Top tap zone: INVERTER (4) */}
              <g
                className="svg-control"
                role="button"
                tabIndex={0}
                aria-pressed={state.changeover === 'inverter'}
                aria-label="Slot 4 Changeover: Flip UP to INVERTER (4)"
                onClick={() => onSetChangeover('inverter')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSetChangeover('inverter');
                  }
                }}
              >
                <rect
                  x="326"
                  y="293"
                  width="66"
                  height="30"
                  rx="4"
                  fill={state.changeover === 'inverter' ? '#7c3aed' : '#cbd5e1'}
                  stroke={state.changeover === 'inverter' ? '#ddd6fe' : '#64748b'}
                  strokeWidth="1.5"
                />
                <text
                  x="359"
                  y="312"
                  textAnchor="middle"
                  fill={state.changeover === 'inverter' ? '#fff' : '#1e293b'}
                  fontSize="9"
                  fontWeight="800"
                >
                  ▲ INV (4)
                </text>
              </g>

              {/* Middle tap zone: OFF */}
              <g
                className="svg-control"
                role="button"
                tabIndex={0}
                aria-pressed={state.changeover === 'off'}
                aria-label="Slot 4 Changeover: Set MIDDLE to OFF"
                onClick={() => onSetChangeover('off')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSetChangeover('off');
                  }
                }}
              >
                <rect
                  x="326"
                  y="328"
                  width="66"
                  height="28"
                  rx="4"
                  fill={state.changeover === 'off' ? '#e11d48' : '#cbd5e1'}
                  stroke={state.changeover === 'off' ? '#fecdd3' : '#64748b'}
                  strokeWidth="1.5"
                />
                <text
                  x="359"
                  y="346"
                  textAnchor="middle"
                  fill={state.changeover === 'off' ? '#fff' : '#334155'}
                  fontSize="9"
                  fontWeight="800"
                >
                  — OFF —
                </text>
              </g>

              {/* Bottom tap zone: DIRECT (0) KE BYPASS */}
              <g
                className="svg-control"
                role="button"
                tabIndex={0}
                aria-pressed={state.changeover === 'direct'}
                aria-label="Slot 4 Changeover: Flip DOWN to DIRECT (0) KE Bypass"
                onClick={() => onSetChangeover('direct')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSetChangeover('direct');
                  }
                }}
              >
                <rect
                  x="326"
                  y="361"
                  width="66"
                  height="34"
                  rx="4"
                  fill={state.changeover === 'direct' ? '#0891b2' : '#cbd5e1'}
                  stroke={state.changeover === 'direct' ? '#cffafe' : '#64748b'}
                  strokeWidth="1.5"
                />
                <text
                  x="359"
                  y="376"
                  textAnchor="middle"
                  fill={state.changeover === 'direct' ? '#fff' : '#1e293b'}
                  fontSize="8.8"
                  fontWeight="800"
                >
                  ▼ DIRECT
                </text>
                <text
                  x="359"
                  y="388"
                  textAnchor="middle"
                  fill={state.changeover === 'direct' ? '#cffafe' : '#475569'}
                  fontSize="8"
                  fontWeight="700"
                >
                  (0) KE
                </text>
              </g>

              {/* Label below */}
              <text x="359" y="450" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="900">
                DIRECT
              </text>
              <text x="359" y="465" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                4 / 0
              </text>
            </g>

            {/* ---------- SLOT 5: OUTPUT / LOAD (CNC Red 2-Pole AC MCB) ---------- */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={state.outputBreaker}
              aria-label={`Slot 5 Output Load Breaker: ${state.outputBreaker ? 'ON' : 'OFF'}`}
              onClick={onToggleOutputBreaker}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleOutputBreaker();
                }
              }}
            >
              <HighlightRing x={409} y={268} w={78} h={140} active={highlights.has('outputBreaker')} />
              <rect x="409" y="268" width="78" height="140" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x="409" y="268" width="78" height="22" rx="5" fill="#dc2626" />
              <text x="448" y="283" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">
                CNC
              </text>
              <rect x="423" y="306" width="50" height="62" rx="5" fill="#334155" />
              <rect
                x="427"
                y={state.outputBreaker ? 310 : 340}
                width="42"
                height="24"
                rx="4"
                fill={state.outputBreaker ? '#dc2626' : '#64748b'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <rect
                x="427"
                y="376"
                width="42"
                height="16"
                rx="3"
                fill={state.outputBreaker ? '#059669' : '#b91c1c'}
              />
              <text x="448" y="388" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">
                {state.outputBreaker ? 'ON' : 'OFF'}
              </text>
              <text x="448" y="450" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="900">
                OUTPUT
              </text>
              <text x="448" y="465" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                5
              </text>
            </g>

            {/* Optional Translucent Green Flip-Up Cover (matching real wall DB box) */}
            {!state.dbCoverOpen && (
              <g
                className="svg-control"
                role="button"
                tabIndex={0}
                aria-label="Open translucent green DB box cover to click breakers"
                onClick={onToggleDbCover}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleDbCover();
                  }
                }}
              >
                <rect
                  x="40"
                  y="254"
                  width="438"
                  height="214"
                  rx="10"
                  fill="#10b981"
                  fillOpacity="0.28"
                  stroke="#34d399"
                  strokeWidth="2"
                />
                <rect x="170" y="338" width="178" height="30" rx="8" fill="#064e3b" fillOpacity="0.92" stroke="#34d399" />
                <text x="259" y="357" textAnchor="middle" fill="#ecfdf5" fontSize="11" fontWeight="700">
                  {UI_TEXT.coverClosed[lang]}
                </text>
              </g>
            )}
          </g>

          {/* =====================================================
              4. INVEREX VEYRON II 2500-24 HYBRID INVERTER
             ===================================================== */}
          <g transform="translate(548, 108)">
            {/* Blue metal chassis */}
            <rect
              width="272"
              height="258"
              rx="14"
              fill="url(#inverterChassis)"
              stroke="#60a5fa"
              strokeWidth="2"
            />
            {/* Top dark control bezel */}
            <rect x="54" y="18" width="164" height="128" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />

            {/* LCD Screen */}
            <rect x="86" y="32" width="114" height="52" rx="5" fill="url(#lcdGlow)" stroke="#334155" strokeWidth="1.5" />
            <text
              x="93"
              y="47"
              fill="#67e8f9"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              SRC: {circuit.inverterInputLabel}
            </text>
            <text
              x="93"
              y="62"
              fill="#a7f3d0"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              LOAD: {circuit.inverterSupplying && state.outputBreaker && state.changeover === 'inverter' ? circuit.loadWatts : 0}W
            </text>
            <text
              x="93"
              y="76"
              fill="#fde68a"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              BATT:{circuit.batteryConnected ? `${circuit.batterySoc}%` : 'OFF'} · PV:{circuit.solarWatts}W
            </text>

            {/* Left Status LEDs (AC/INV, CHG, FAULT) */}
            <g transform="translate(69, 44)">
              <circle r="4" fill={circuit.inverterSupplying ? '#22c55e' : '#14532d'} />
              <text x="0" y="9" textAnchor="middle" fill="#cbd5e1" fontSize="5.5" fontWeight="700">INV</text>
            </g>
            <g transform="translate(69, 61)">
              <circle r="4" fill={circuit.inverterChargingLed ? '#f59e0b' : '#451a03'} />
              <text x="0" y="9" textAnchor="middle" fill="#cbd5e1" fontSize="5.5" fontWeight="700">CHG</text>
            </g>
            <g transform="translate(69, 78)">
              <circle
                r="4"
                fill={circuit.inverterFaultLed ? '#ef4444' : '#450a0a'}
                className={circuit.inverterFaultLed ? 'led-blink' : ''}
              />
              <text x="0" y="9" textAnchor="middle" fill="#cbd5e1" fontSize="5.5" fontWeight="700">FLT</text>
            </g>

            {/* Menu decorative buttons */}
            {[104, 126, 148, 170].map((cx) => (
              <circle key={cx} cx={cx} cy={96} r="5.5" fill="#0f172a" stroke="#f97316" strokeWidth="1.2" />
            ))}

            {/* INTERACTIVE MAIN POWER BUTTON WITH GLOWING BLUE LIGHT RING */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={state.inverterButton}
              aria-label={`Inverter Blue Power Button: ${state.inverterButton ? 'ON' : 'OFF'}`}
              onClick={onToggleInverterButton}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleInverterButton();
                }
              }}
              transform="translate(136, 126)"
            >
              {highlights.has('inverterButton') && (
                <circle r="24" fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="6 4" className="guide-highlight" />
              )}
              {/* Glowing blue halo when ON and supplying */}
              {circuit.inverterBlueLight && (
                <circle r="20" fill="#38bdf8" opacity="0.48" filter="url(#glowStrong)" />
              )}
              <circle
                r="14.5"
                fill="#0f172a"
                stroke={
                  circuit.inverterBlueLight
                    ? '#38bdf8'
                    : state.inverterButton && !circuit.inverterHasSource
                      ? '#f59e0b'
                      : '#475569'
                }
                strokeWidth="3.2"
              />
              {/* Power icon inside ring */}
              <path
                d="M -4.2 -3.5 A 5.5 5.5 0 1 0 4.2 -3.5"
                fill="none"
                stroke={circuit.inverterBlueLight ? '#e0f2fe' : '#64748b'}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="-6.8"
                x2="0"
                y2="-1.2"
                stroke={circuit.inverterBlueLight ? '#e0f2fe' : '#64748b'}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>

            {/* Brand Text */}
            <text x="136" y="180" textAnchor="middle" fill="#f8fafc" fontSize="20" fontWeight="900" letterSpacing="2">
              INVEREX
            </text>
            <text x="22" y="218" fill="#dbeafe" fontSize="13" fontWeight="800" fontStyle="italic">
              VEYRON II
            </text>
            <text x="250" y="218" textAnchor="end" fill="#dbeafe" fontSize="12.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              2500-24
            </text>

            {/* Yellow CAUTION sticker matching real inverter */}
            <g transform="translate(18, 226)">
              <rect width="74" height="22" rx="3" fill="#facc15" />
              <text x="37" y="14.5" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900">
                ▲ CAUTION
              </text>
            </g>

            {/* Blue Light status pill */}
            <text
              x="166"
              y="241"
              textAnchor="middle"
              fill={circuit.inverterBlueLight ? '#7dd3fc' : '#94a3b8'}
              fontSize="9"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {circuit.inverterBlueLight
                ? 'BLUE LIGHT: ON'
                : state.inverterButton
                  ? 'NO INPUT'
                  : 'POWER: OFF'}
            </text>

            {/* Bottom Port Labels */}
            <text x="28" y="253" textAnchor="middle" fill="#93c5fd" fontSize="7" fontWeight="700">AC IN</text>
            <text x="60" y="253" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontWeight="700">AC OUT</text>
            <text x="136" y="253" textAnchor="middle" fill="#86efac" fontSize="7" fontWeight="700">BATT ±</text>
            <text x="226" y="253" textAnchor="middle" fill="#fde68a" fontSize="7" fontWeight="700">PV MC4</text>

            {/* Camera/Info button */}
            <InfoBadge x={250} y={24} label="Inspect Inverex Veyron II inverter" onClick={() => onOpenModal('inverter')} />
          </g>

          {/* =====================================================
              5. DJDC (Dongjin Power) 24V LITHIUM BATTERY
             ===================================================== */}
          <g transform="translate(598, 430)">
            {/* White outer chassis matching real wall battery */}
            <rect width="172" height="182" rx="16" fill="url(#batteryBody)" stroke="#94a3b8" strokeWidth="2" />
            {/* Orange terminal boots on top */}
            <rect x="52" y="-7" width="28" height="12" rx="3" fill="#ea580c" stroke="#7c2d12" strokeWidth="1" />
            <rect x="92" y="-7" width="28" height="12" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="1" />
            {/* Black vertical center panel */}
            <rect x="54" y="0" width="64" height="182" rx="6" fill="#0f172a" />

            {/* Branding */}
            <text x="86" y="24" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="900">
              DJDC
            </text>
            <text x="86" y="34" textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontWeight="700">
              DONGJIN POWER
            </text>

            {/* RUN & ALM LEDs */}
            <g transform="translate(72, 47)">
              <circle r="3.8" fill={circuit.batteryConnected ? '#10b981' : '#064e3b'} />
              <text x="16" y="2.5" fill="#cbd5e1" fontSize="7" fontWeight="700">RUN</text>
            </g>
            <g transform="translate(72, 60)">
              <circle
                r="3.8"
                fill={circuit.batteryAlarm ? '#ef4444' : '#450a0a'}
                className={circuit.batteryAlarm ? 'led-blink' : ''}
              />
              <text x="16" y="2.5" fill="#cbd5e1" fontSize="7" fontWeight="700">ALM</text>
            </g>

            {/* Vertical 10-bar Blue SOC Indicator (10%..100%) */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
              const isLit = i < litBars;
              const yPos = 136 - i * 7;
              return (
                <rect
                  key={i}
                  x="76"
                  y={yPos}
                  width="20"
                  height="4.2"
                  rx="1"
                  fill={
                    isLit
                      ? state.batteryLevel === 'low'
                        ? '#f59e0b'
                        : '#38bdf8'
                      : '#1e293b'
                  }
                />
              );
            })}
            <text x="68" y="79" textAnchor="end" fill="#64748b" fontSize="6.5" fontFamily="JetBrains Mono, monospace">100%</text>
            <text x="68" y="140" textAnchor="end" fill="#64748b" fontSize="6.5" fontFamily="JetBrains Mono, monospace">10%</text>

            {/* Interactive Battery Power Button */}
            <g
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={state.batteryButton}
              aria-label={`DJDC Battery Power Button: ${state.batteryButton ? 'ON' : 'OFF'}`}
              onClick={onToggleBatteryButton}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleBatteryButton();
                }
              }}
              transform="translate(86, 161)"
            >
              {highlights.has('batteryButton') && (
                <rect x="-29" y="-15" width="58" height="30" rx="8" fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="5 3" className="guide-highlight" />
              )}
              <rect
                x="-24"
                y="-11"
                width="48"
                height="22"
                rx="11"
                fill={state.batteryButton ? '#065f46' : '#334155'}
                stroke={state.batteryButton ? '#34d399' : '#64748b'}
                strokeWidth="1.8"
              />
              <text y="3.5" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="800">
                {state.batteryButton ? 'ON' : 'OFF'}
              </text>
            </g>

            {/* Side SOC readout */}
            <text x="145" y="110" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="900" fontFamily="JetBrains Mono, monospace">
              {circuit.batteryConnected ? `${circuit.batterySoc}%` : '--'}
            </text>
            <text x="145" y="124" textAnchor="middle" fill="#475569" fontSize="8" fontWeight="800">
              24V LiFePO4
            </text>

            {/* Info/Camera button */}
            <InfoBadge x={152} y={22} label="Inspect DJDC lithium battery" onClick={() => onOpenModal('battery')} />
          </g>

          {/* =====================================================
              6. HOUSE LOAD (Right Side — Warm Lit Windows)
             ===================================================== */}
          <g transform="translate(896, 174)">
            <rect
              width="196"
              height="264"
              rx="18"
              fill="#0f172a"
              stroke={circuit.housePowered ? (isHouseBypass ? KE_COLOR : OUT_GLOW) : '#334155'}
              strokeWidth={circuit.housePowered ? '2.5' : '1.5'}
            />

            {/* House Illustration */}
            <g transform="translate(28, 30)">
              {/* Roof */}
              <polygon
                points="70,8 4,62 136,62"
                fill={circuit.housePowered ? '#312e81' : '#1e293b'}
                stroke={circuit.housePowered ? (isHouseBypass ? '#67e8f9' : '#c4b5fd') : '#475569'}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Walls */}
              <rect
                x="18"
                y="62"
                width="104"
                height="94"
                rx="4"
                fill={circuit.housePowered ? '#1e293b' : '#0b1220'}
                stroke={circuit.housePowered ? (isHouseBypass ? '#67e8f9' : '#a78bfa') : '#334155'}
                strokeWidth="2"
              />
              {/* Windows (glow warm yellow when powered!) */}
              <rect
                x="32"
                y="78"
                width="26"
                height="26"
                rx="3"
                fill={circuit.housePowered ? 'url(#houseGlow)' : '#1e293b'}
                stroke="#475569"
                strokeWidth="1.5"
                filter={circuit.housePowered ? 'url(#glowStrong)' : undefined}
              />
              <line x1="45" y1="78" x2="45" y2="104" stroke="#78350f" strokeOpacity={circuit.housePowered ? 0.5 : 0.2} />
              <line x1="32" y1="91" x2="58" y2="91" stroke="#78350f" strokeOpacity={circuit.housePowered ? 0.5 : 0.2} />

              <rect
                x="82"
                y="78"
                width="26"
                height="26"
                rx="3"
                fill={circuit.housePowered ? 'url(#houseGlow)' : '#1e293b'}
                stroke="#475569"
                strokeWidth="1.5"
                filter={circuit.housePowered ? 'url(#glowStrong)' : undefined}
              />
              <line x1="95" y1="78" x2="95" y2="104" stroke="#78350f" strokeOpacity={circuit.housePowered ? 0.5 : 0.2} />
              <line x1="82" y1="91" x2="108" y2="91" stroke="#78350f" strokeOpacity={circuit.housePowered ? 0.5 : 0.2} />

              {/* Front Door */}
              <rect
                x="58"
                y="116"
                width="24"
                height="40"
                rx="3"
                fill={circuit.housePowered ? '#451a03' : '#111827'}
                stroke={circuit.housePowered ? '#f59e0b' : '#334155'}
                strokeWidth="1.5"
              />
            </g>

            {/* Live Home Status Readout */}
            <text
              x="98"
              y="208"
              textAnchor="middle"
              fill={circuit.housePowered ? '#f8fafc' : '#94a3b8'}
              fontSize="13"
              fontWeight="800"
            >
              {getHouseStatusLabel(circuit.houseSource, lang)}
            </text>
            <rect
              x="34"
              y="222"
              width="128"
              height="26"
              rx="13"
              fill={circuit.housePowered ? (isHouseBypass ? '#083344' : '#2e1065') : '#450a0a'}
              stroke={circuit.housePowered ? (isHouseBypass ? KE_COLOR : OUT_GLOW) : '#ef4444'}
              strokeWidth="1.5"
            />
            <text
              x="98"
              y="239"
              textAnchor="middle"
              fill={circuit.housePowered ? '#f8fafc' : '#fecaca'}
              fontSize="11"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {circuit.housePowered ? `POWER ON · ${circuit.loadWatts}W` : UI_TEXT.houseNoPower[lang]}
            </text>
          </g>
        </svg>
      </div>

      {/* Accessible Wire Legend (Color + Pattern + Text) */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-4 py-2.5 text-xs">
        <span className="font-semibold text-slate-400">{UI_TEXT.legendTitle[lang]}:</span>
        {[
          { color: 'bg-amber-400', label: UI_TEXT.legendSolar[lang] },
          { color: 'bg-cyan-400', label: UI_TEXT.legendKe[lang] },
          { color: 'bg-emerald-400', label: UI_TEXT.legendBattery[lang] },
          { color: 'bg-violet-300', label: UI_TEXT.legendOutput[lang] },
          { color: 'bg-slate-600', label: UI_TEXT.legendDead[lang] },
        ].map(({ color, label }) => (
          <span key={label} className="inline-flex items-center gap-2 text-slate-200">
            <span className={`inline-block h-1.5 w-6 rounded-full ${color}`} aria-hidden="true" />
            <span>{label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
