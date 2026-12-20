import React from 'react';
import { Terminal, Cpu, Activity } from 'lucide-react';
import {
  FAN_SPEED_LEVELS,
  LED_COLOR_OPTIONS,
  type FanSpeed,
  type FirmwareLog,
  type LedColorId,
} from '../types/iot';

interface ArduinoCircuitViewProps {
  ledOn: boolean;
  ledColor: LedColorId;
  ledBrightness: number;
  fanSpeed: FanSpeed;
  temperature: number;
  autoCooling: boolean;
  isAutoTriggered: boolean;
  txBlink: boolean;
  rxBlink: boolean;
  firmwareLogs: FirmwareLog[];
}

const TOP_LEFT_PINS = [
  { label: 'SCL', x: 92 },
  { label: 'SDA', x: 109 },
  { label: 'AREF', x: 126 },
  { label: 'GND', x: 143, active: 'gnd-top' },
  { label: '13', x: 160 },
  { label: '12', x: 177 },
  { label: '~11', x: 194, active: 'd11' },
  { label: '~10', x: 211 },
  { label: '~9', x: 228, active: 'd9' },
  { label: '8', x: 245 },
];

const TOP_RIGHT_PINS = [
  { label: '7', x: 270 },
  { label: '~6', x: 287 },
  { label: '~5', x: 304 },
  { label: '4', x: 321 },
  { label: '~3', x: 338 },
  { label: '2', x: 355 },
  { label: 'TX1', x: 372 },
  { label: 'RX0', x: 389 },
];

const POWER_PINS = [
  { label: 'IOREF', x: 136 },
  { label: 'RST', x: 153 },
  { label: '3.3V', x: 170 },
  { label: '5V', x: 187, active: '5v' },
  { label: 'GND', x: 204, active: 'gnd-bot-1' },
  { label: 'GND', x: 221, active: 'gnd-bot-2' },
  { label: 'Vin', x: 238 },
];

const ANALOG_PINS = [
  { label: 'A0', x: 288, active: 'a0' },
  { label: 'A1', x: 305 },
  { label: 'A2', x: 322 },
  { label: 'A3', x: 339 },
  { label: 'A4', x: 356 },
  { label: 'A5', x: 373 },
];

export const ArduinoCircuitView: React.FC<ArduinoCircuitViewProps> = ({
  ledOn,
  ledColor,
  ledBrightness,
  fanSpeed,
  temperature,
  autoCooling,
  isAutoTriggered,
  txBlink,
  rxBlink,
  firmwareLogs,
}) => {
  const colorOption =
    LED_COLOR_OPTIONS.find((c) => c.id === ledColor) ?? LED_COLOR_OPTIONS[0];
  const ledActive = ledOn && ledBrightness > 0;
  const ledOpacity = ledActive ? 0.25 + (ledBrightness / 100) * 0.75 : 0.15;
  const ledPwm = ledOn ? Math.round((ledBrightness / 100) * 255) : 0;
  const fanPwm = FAN_SPEED_LEVELS[fanSpeed].pwm;

  const ledFlowDuration =
    ledBrightness >= 75 ? '0.45s' : ledBrightness >= 40 ? '0.75s' : '1.1s';
  const fanFlowDuration =
    fanSpeed === 3 ? '0.32s' : fanSpeed === 2 ? '0.6s' : '1.05s';
  const fanSpinDuration =
    fanSpeed === 3 ? '0.28s' : fanSpeed === 2 ? '0.6s' : '1.25s';

  const adcValue = Math.round(((temperature - 10) / 40) * 1023);

  return (
    <section className="w-[58%] h-full flex flex-col gap-2.5 min-h-0">
      {/* Section Header */}
      <div className="flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-5 rounded-full bg-indigo-600" />
          <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">
            실시간 아두이노 우노 핀 배선도 &amp; 가상 하드웨어{' '}
            <span className="text-xs font-semibold text-slate-500">
              (SVG Circuit &amp; Reaction)
            </span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> D11 LED
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
            <span className="w-2 h-2 rounded-full bg-sky-500" /> D9 팬
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> A0 센서
          </span>
        </div>
      </div>

      {/* Main SVG Circuit Diagram Area with Breadboard Grid */}
      <div className="flex-1 min-h-0 rounded-xl border border-slate-300 shadow-2xs circuit-grid-bg relative overflow-hidden flex items-center justify-center p-2">
        {/* Top-left floating badge */}
        <div className="absolute top-2.5 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-xs border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs">
          <Cpu className="w-3.5 h-3.5 text-sky-600" />
          Arduino Uno R3 실물 핀 배치 (상단: DIGITAL / 하단: POWER &amp; ANALOG)
        </div>

        {/* Auto cooling status pill */}
        {autoCooling && (
          <div
            className={`absolute top-2.5 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border shadow-2xs ${
              isAutoTriggered
                ? 'bg-red-600 text-white border-red-700 animate-pulse'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            {isAutoTriggered
              ? 'AUTO COOLING ACTIVE (≥ 28°C)'
              : 'AUTO COOLING STANDBY (< 28°C)'}
          </div>
        )}

        <svg
          viewBox="0 0 880 470"
          className="w-full h-full max-h-full select-none"
          preserveAspectRatio="xMidYMid meet"
          aria-label="아두이노 우노 실시간 핀 배선도"
        >
          <defs>
            {/* LED Radial Glow */}
            <radialGradient id="ledGlowGrad" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop
                offset="45%"
                stopColor={colorOption.hex}
                stopOpacity={ledActive ? 0.95 : 0.25}
              />
              <stop
                offset="100%"
                stopColor={colorOption.glowHex}
                stopOpacity={ledActive ? 0.85 : 0.15}
              />
            </radialGradient>

            {/* Subtle PCB Shadow */}
            <filter id="pcbShadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow
                dx="0"
                dy="6"
                stdDeviation="6"
                floodColor="#0f172a"
                floodOpacity="0.16"
              />
            </filter>

            {/* Module Shadow */}
            <filter id="moduleShadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow
                dx="0"
                dy="3"
                stdDeviation="4"
                floodColor="#0f172a"
                floodOpacity="0.12"
              />
            </filter>
          </defs>

          {/* ==================== JUMPER WIRES (TOP HEADER -> LED & FAN/RELAY) ==================== */}
          {/* Top GND (x=143, y=94) -> LED (-) (x=568, y=108) */}
          <path
            d="M 143 94 C 143 18, 465 20, 505 108 L 568 108"
            fill="none"
            stroke="#475569"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          />

          {/* D11 (~PWM) (x=194, y=94) -> LED (+) (x=568, y=78) */}
          <path
            d="M 194 94 C 194 40, 440 42, 480 78 L 568 78"
            fill="none"
            stroke="#eab308"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={ledActive ? 0.35 : 0.72}
          />
          {ledActive && (
            <path
              d="M 194 94 C 194 40, 440 42, 480 78 L 568 78"
              fill="none"
              stroke={colorOption.glowHex}
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="wire-flow-forward"
              style={{ '--flow-duration': ledFlowDuration } as React.CSSProperties}
            />
          )}

          {/* D9 (~PWM) (x=228, y=94) -> Fan / Relay (+) (x=568, y=215) */}
          <path
            d="M 228 94 C 228 56, 430 62, 462 215 L 568 215"
            fill="none"
            stroke="#0284c7"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={fanSpeed > 0 ? 0.35 : 0.72}
          />
          {fanSpeed > 0 && (
            <path
              d="M 228 94 C 228 56, 430 62, 462 215 L 568 215"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="wire-flow-forward"
              style={{ '--flow-duration': fanFlowDuration } as React.CSSProperties}
            />
          )}

          {/* ==================== JUMPER WIRES (BOTTOM HEADER -> FAN/RELAY GND & TEMP SENSOR) ==================== */}
          {/* Bottom GND #2 (x=221, y=370) -> Fan / Relay (-) (x=568, y=245) */}
          <path
            d="M 221 370 C 221 416, 435 416, 472 245 L 568 245"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          />

          {/* 5V (x=187, y=370) -> Sensor VCC (x=568, y=348) */}
          <path
            d="M 187 370 C 187 450, 455 450, 488 348 L 568 348"
            fill="none"
            stroke="#ef4444"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          />

          {/* Bottom GND #1 (x=204, y=370) -> Sensor GND (x=568, y=376) */}
          <path
            d="M 204 370 C 204 434, 468 434, 502 376 L 568 376"
            fill="none"
            stroke="#64748b"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          />

          {/* A0 (TEMP) (x=288, y=370) <- Sensor DATA (x=568, y=404) [Reverse Flow] */}
          <path
            d="M 288 370 C 288 418, 470 420, 510 404 L 568 404"
            fill="none"
            stroke="#10b981"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.35"
          />
          <path
            d="M 288 370 C 288 418, 470 420, 510 404 L 568 404"
            fill="none"
            stroke={temperature >= 28 ? '#ef4444' : '#34d399'}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="wire-flow-reverse"
            style={
              {
                '--flow-duration': temperature >= 28 ? '0.45s' : '0.85s',
              } as React.CSSProperties
            }
          />

          {/* ==================== ARDUINO UNO R3 BOARD (REALISTIC TOP-DOWN) ==================== */}
          <g filter="url(#pcbShadow)" data-tour="arduino-board">
            {/* Main Blue PCB */}
            <path
              d="M 42 100 L 394 100 L 408 114 L 408 350 L 394 364 L 42 364 Z"
              fill="#0369a1"
              stroke="#075985"
              strokeWidth="2.5"
            />
            <path
              d="M 48 106 L 391 106 L 402 117 L 402 347 L 391 358 L 48 358 Z"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1"
              opacity="0.35"
            />

            {/* Mounting Holes (matching real Uno R3 positions) */}
            <circle cx="72" cy="116" r="5.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="386" cy="166" r="5.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="386" cy="306" r="5.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="114" cy="348" r="5.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* USB-B Port (Top-Left) */}
            <rect
              x="16"
              y="134"
              width="58"
              height="66"
              rx="3"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="2"
            />
            <rect x="22" y="142" width="44" height="50" rx="2" fill="#94a3b8" />
            <text x="44" y="171" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">
              USB
            </text>

            {/* DC Barrel Jack (Bottom-Left) */}
            <rect
              x="18"
              y="286"
              width="58"
              height="52"
              rx="3"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <circle cx="46" cy="312" r="10" fill="#475569" />

            {/* Reset Button (Top-Left corner) */}
            <rect x="52" y="108" width="14" height="14" rx="2" fill="#e2e8f0" stroke="#64748b" />
            <circle cx="59" cy="115" r="4" fill="#ef4444" />

            {/* 16MHz Crystal */}
            <rect
              x="92"
              y="182"
              width="34"
              height="14"
              rx="7"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.5"
            />

            {/* Voltage Regulator & Capacitors */}
            <circle cx="106" cy="284" r="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="136" cy="284" r="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />

            {/* ATmega328P Microcontroller Chip (Center-Right) */}
            <rect
              x="212"
              y="222"
              width="48"
              height="48"
              rx="3"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="2"
              transform="rotate(45 236 246)"
            />
            <text
              x="236"
              y="249"
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#e2e8f0"
            >
              ATmega
            </text>

            {/* Arduino UNO Silkscreen */}
            <text
              x="294"
              y="214"
              textAnchor="middle"
              fontSize="24"
              fontWeight="900"
              fill="#ffffff"
              letterSpacing="1"
            >
              UNO
            </text>
            <text
              x="294"
              y="230"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#bae6fd"
              letterSpacing="1.5"
            >
              ARDUINO R3
            </text>

            {/* Status LEDs: ON, TX, RX */}
            <g transform="translate(154, 198)">
              <circle cx="0" cy="0" r="4" fill="#22c55e" />
              <text x="8" y="3" fontSize="8.5" fontWeight="bold" fill="#e0f2fe">
                ON
              </text>
              <circle cx="0" cy="18" r="4" fill={txBlink ? '#facc15' : '#475569'} />
              <text x="8" y="21" fontSize="8.5" fontWeight="bold" fill="#e0f2fe">
                TX
              </text>
              <circle cx="0" cy="36" r="4" fill={rxBlink ? '#38bdf8' : '#475569'} />
              <text x="8" y="39" fontSize="8.5" fontWeight="bold" fill="#e0f2fe">
                RX
              </text>
            </g>

            {/* ICSP 6-pin Header (Right Edge) */}
            <g transform="translate(370, 218)">
              {[0, 1].map((col) =>
                [0, 1, 2].map((row) => (
                  <rect
                    key={`${col}-${row}`}
                    x={col * 10}
                    y={row * 10}
                    width="6"
                    height="6"
                    rx="1"
                    fill="#1e293b"
                    stroke="#cbd5e1"
                    strokeWidth="0.8"
                  />
                ))
              )}
            </g>

            {/* ==================== TOP DIGITAL HEADER (BLACK FEMALE SOCKETS) ==================== */}
            <rect x="83" y="100" width="172" height="18" rx="2" fill="#0f172a" />
            <rect x="261" y="100" width="137" height="18" rx="2" fill="#0f172a" />
            <text x="236" y="150" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#bae6fd">
              DIGITAL (PWM ~)
            </text>

            {TOP_LEFT_PINS.map((pin) => {
              const isHighlighted = Boolean(pin.active);
              return (
                <g key={pin.label}>
                  <rect
                    x={pin.x - 4.5}
                    y="104"
                    width="9"
                    height="10"
                    rx="1"
                    fill={
                      pin.active === 'd11'
                        ? '#f59e0b'
                        : pin.active === 'd9'
                          ? '#38bdf8'
                          : pin.active === 'gnd-top'
                            ? '#64748b'
                            : '#334155'
                    }
                  />
                  {/* Jumper Plug sticking UP for active pins */}
                  {isHighlighted && (
                    <rect
                      x={pin.x - 5}
                      y="90"
                      width="10"
                      height="15"
                      rx="2"
                      fill={
                        pin.active === 'd11'
                          ? '#f59e0b'
                          : pin.active === 'd9'
                            ? '#0284c7'
                            : '#334155'
                      }
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                  )}
                  <text
                    x={pin.x}
                    y="131"
                    textAnchor="middle"
                    fontSize={isHighlighted ? '9.5' : '7.5'}
                    fontFamily="monospace"
                    fontWeight={isHighlighted ? '900' : '600'}
                    fill={
                      pin.active === 'd11'
                        ? '#fde047'
                        : pin.active === 'd9'
                          ? '#7dd3fc'
                          : pin.active === 'gnd-top'
                            ? '#ffffff'
                            : '#cbd5e1'
                    }
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}

            {TOP_RIGHT_PINS.map((pin) => (
              <g key={pin.label}>
                <rect x={pin.x - 4.5} y="104" width="9" height="10" rx="1" fill="#334155" />
                <text
                  x={pin.x}
                  y="131"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontFamily="monospace"
                  fontWeight="600"
                  fill="#cbd5e1"
                >
                  {pin.label}
                </text>
              </g>
            ))}

            {/* ==================== BOTTOM POWER & ANALOG HEADERS ==================== */}
            <rect x="127" y="346" width="121" height="18" rx="2" fill="#0f172a" />
            <rect x="279" y="346" width="104" height="18" rx="2" fill="#0f172a" />
            <text x="187" y="320" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#bae6fd">
              POWER
            </text>
            <text x="331" y="320" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#bae6fd">
              ANALOG IN
            </text>

            {POWER_PINS.map((pin, idx) => {
              const isHighlighted = Boolean(pin.active);
              return (
                <g key={`${pin.label}-${idx}`}>
                  <rect
                    x={pin.x - 4.5}
                    y="350"
                    width="9"
                    height="10"
                    rx="1"
                    fill={
                      pin.active === '5v'
                        ? '#ef4444'
                        : pin.active === 'gnd-bot-1' || pin.active === 'gnd-bot-2'
                          ? '#64748b'
                          : '#334155'
                    }
                  />
                  {/* Jumper Plug sticking DOWN for active pins */}
                  {isHighlighted && (
                    <rect
                      x={pin.x - 5}
                      y="359"
                      width="10"
                      height="15"
                      rx="2"
                      fill={
                        pin.active === '5v'
                          ? '#ef4444'
                          : pin.active === 'gnd-bot-1'
                            ? '#64748b'
                            : '#1e293b'
                      }
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                  )}
                  <text
                    x={pin.x}
                    y="338"
                    textAnchor="middle"
                    fontSize={isHighlighted ? '9' : '7.2'}
                    fontFamily="monospace"
                    fontWeight={isHighlighted ? '900' : '600'}
                    fill={
                      pin.active === '5v'
                        ? '#fca5a5'
                        : pin.active === 'gnd-bot-1' || pin.active === 'gnd-bot-2'
                          ? '#ffffff'
                          : '#cbd5e1'
                    }
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}

            {ANALOG_PINS.map((pin) => {
              const isHighlighted = Boolean(pin.active);
              return (
                <g key={pin.label}>
                  <rect
                    x={pin.x - 4.5}
                    y="350"
                    width="9"
                    height="10"
                    rx="1"
                    fill={pin.active === 'a0' ? '#10b981' : '#334155'}
                  />
                  {isHighlighted && (
                    <rect
                      x={pin.x - 5}
                      y="359"
                      width="10"
                      height="15"
                      rx="2"
                      fill="#10b981"
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                  )}
                  <text
                    x={pin.x}
                    y="338"
                    textAnchor="middle"
                    fontSize={isHighlighted ? '9.5' : '7.5'}
                    fontFamily="monospace"
                    fontWeight={isHighlighted ? '900' : '600'}
                    fill={pin.active === 'a0' ? '#6ee7b7' : '#cbd5e1'}
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Pin Callout Badges near wires */}
          <g fontSize="10" fontFamily="monospace" fontWeight="800">
            <rect x="122" y="64" width="42" height="17" rx="4" fill="#334155" />
            <text x="143" y="76" textAnchor="middle" fill="#ffffff">
              GND
            </text>

            <rect x="174" y="64" width="40" height="17" rx="4" fill="#f59e0b" />
            <text x="194" y="76" textAnchor="middle" fill="#ffffff">
              D11
            </text>

            <rect x="210" y="64" width="36" height="17" rx="4" fill="#0284c7" />
            <text x="228" y="76" textAnchor="middle" fill="#ffffff">
              D9
            </text>

            <rect x="166" y="382" width="30" height="17" rx="4" fill="#ef4444" />
            <text x="181" y="394" textAnchor="middle" fill="#ffffff">
              5V
            </text>

            <rect x="198" y="382" width="46" height="17" rx="4" fill="#334155" />
            <text x="221" y="394" textAnchor="middle" fill="#ffffff">
              GND×2
            </text>

            <rect x="270" y="382" width="36" height="17" rx="4" fill="#10b981" />
            <text x="288" y="394" textAnchor="middle" fill="#ffffff">
              A0
            </text>
          </g>

          {/* ==================== VIRTUAL HARDWARE MODULES ==================== */}
          <g data-tour="hardware-modules">
          {/* ==================== COMPONENT 1: RGB SMART LED MODULE ==================== */}
          <g filter="url(#moduleShadow)">
            <rect
              x="570"
              y="28"
              width="280"
              height="116"
              rx="12"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Pin Headers on Left Edge */}
            <rect x="560" y="71" width="14" height="14" rx="2" fill="#f59e0b" />
            <text x="582" y="82" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#b45309">
              + (D11)
            </text>
            <rect x="560" y="101" width="14" height="14" rx="2" fill="#334155" />
            <text x="582" y="112" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#475569">
              - (GND)
            </text>

            {/* Title & Live Value */}
            <text x="645" y="52" fontSize="13" fontWeight="800" fill="#1e293b">
              RGB 스마트 LED 모듈
            </text>
            <text x="645" y="72" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#475569">
              상태: {ledActive ? `ON (${colorOption.label})` : 'OFF'}
            </text>
            <text x="645" y="90" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#2563eb">
              PWM: {ledPwm} / 255
            </text>

            {/* LED Bulb Visual */}
            <g
              style={{
                filter: ledActive
                  ? `drop-shadow(0 0 ${8 + (ledBrightness / 100) * 18}px ${colorOption.glowHex})`
                  : 'none',
                transition: 'filter 0.25s ease',
              }}
            >
              <rect x="780" y="96" width="38" height="12" rx="3" fill="#94a3b8" />
              <path
                d="M 783 96 L 783 68 A 16 16 0 0 1 815 68 L 815 96 Z"
                fill="url(#ledGlowGrad)"
                stroke={ledActive ? colorOption.glowHex : '#cbd5e1'}
                strokeWidth="2"
                opacity={ledOpacity}
              />
              <ellipse cx="793" cy="66" rx="4" ry="7" fill="#ffffff" opacity="0.65" />
            </g>
          </g>

          {/* ==================== COMPONENT 2: DC COOLING FAN MOTOR ==================== */}
          <g filter="url(#moduleShadow)">
            <rect
              x="570"
              y="166"
              width="280"
              height="122"
              rx="12"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Pin Headers on Left Edge */}
            <rect x="560" y="208" width="14" height="14" rx="2" fill="#0284c7" />
            <text x="582" y="219" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0369a1">
              + (D9)
            </text>
            <rect x="560" y="238" width="14" height="14" rx="2" fill="#334155" />
            <text x="582" y="249" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#475569">
              - (GND)
            </text>

            {/* Title & Live Value */}
            <text x="645" y="192" fontSize="13" fontWeight="800" fill="#1e293b">
              DC 쿨링 팬 모터
            </text>
            <text x="645" y="212" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#475569">
              속도: {FAN_SPEED_LEVELS[fanSpeed].label}
            </text>
            <text x="645" y="230" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#0284c7">
              PWM: {fanPwm} / 255
            </text>

            {/* Fan Shroud & Spinning Blades */}
            <g transform="translate(799, 227)">
              <circle
                cx="0"
                cy="0"
                r="40"
                fill="#f1f5f9"
                stroke={fanSpeed > 0 ? '#0284c7' : '#94a3b8'}
                strokeWidth="3"
              />
              <circle cx="0" cy="0" r="34" fill="#e2e8f0" />

              <g
                className={fanSpeed > 0 ? 'fan-blades-spin' : ''}
                style={
                  fanSpeed > 0
                    ? ({ '--spin-duration': fanSpinDuration } as React.CSSProperties)
                    : undefined
                }
              >
                {[0, 72, 144, 216, 288].map((angle) => (
                  <path
                    key={angle}
                    d="M 0 0 C 8 -14, 22 -24, 26 -10 C 28 -2, 14 4, 0 0 Z"
                    fill={fanSpeed > 0 ? '#0284c7' : '#64748b'}
                    transform={`rotate(${angle})`}
                  />
                ))}
                <circle cx="0" cy="0" r="7" fill="#1e293b" />
              </g>
            </g>
          </g>

          {/* ==================== COMPONENT 3: TEMP SENSOR MODULE ==================== */}
          <g filter="url(#moduleShadow)">
            <rect
              x="570"
              y="310"
              width="280"
              height="122"
              rx="12"
              fill="#ffffff"
              stroke={temperature >= 28 ? '#fca5a5' : '#cbd5e1'}
              strokeWidth="2"
            />
            {/* Pin Headers on Left Edge */}
            <rect x="560" y="341" width="14" height="14" rx="2" fill="#ef4444" />
            <text x="582" y="352" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#dc2626">
              VCC (5V)
            </text>
            <rect x="560" y="369" width="14" height="14" rx="2" fill="#334155" />
            <text x="582" y="380" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#475569">
              GND
            </text>
            <rect x="560" y="397" width="14" height="14" rx="2" fill="#10b981" />
            <text x="582" y="408" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#059669">
              DATA (A0)
            </text>

            {/* Title & Live Value */}
            <text x="652" y="336" fontSize="13" fontWeight="800" fill="#1e293b">
              온도 센서 모듈
            </text>
            <text
              x="652"
              y="362"
              fontSize="18"
              fontFamily="monospace"
              fontWeight="900"
              fill={temperature >= 28 ? '#dc2626' : '#059669'}
            >
              {temperature.toFixed(1)}°C
            </text>
            <text x="652" y="382" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#475569">
              ADC: {adcValue} / 1023
            </text>
            <text x="652" y="400" fontSize="10.5" fontWeight="700" fill="#059669">
              ← A0 핀으로 데이터 전송 중
            </text>

            {/* Sensor Blue Housing Icon */}
            <g transform="translate(777, 344)">
              <rect
                x="0"
                y="0"
                width="48"
                height="56"
                rx="6"
                fill="#0284c7"
                stroke="#0369a1"
                strokeWidth="2"
              />
              {[0, 1, 2].map((row) =>
                [0, 1, 2].map((col) => (
                  <rect
                    key={`${row}-${col}`}
                    x={9 + col * 11}
                    y={10 + row * 12}
                    width="7"
                    height="7"
                    rx="1.5"
                    fill="#e0f2fe"
                  />
                ))
              )}
              {temperature >= 28 && (
                <circle
                  cx="24"
                  cy="28"
                  r="28"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                  className="sensor-pulse"
                />
              )}
            </g>
          </g>
          </g>
        </svg>
      </div>

      {/* Bottom Embedded Firmware Log Console */}
      <div
        data-tour="firmware-console"
        className="h-32 shrink-0 bg-slate-900 rounded-xl border border-slate-800 shadow-inner flex flex-col overflow-hidden"
      >
        <div className="px-3.5 py-1.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-xs font-bold text-slate-200">
              임베디드 펌웨어 실행 로그 콘솔 (Arduino C++)
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            loop() running
          </span>
        </div>
        <div className="flex-1 overflow-y-auto terminal-scroll p-2.5 font-mono text-xs space-y-1">
          {firmwareLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 leading-tight">
              <span className="text-slate-500 shrink-0">[{log.time}]</span>
              <span
                className={`font-bold shrink-0 ${
                  log.level === 'alert'
                    ? 'text-red-400'
                    : log.level === 'warn'
                      ? 'text-amber-400'
                      : 'text-sky-400'
                }`}
              >
                [{log.pin}]
              </span>
              <span
                className={
                  log.level === 'alert'
                    ? 'text-red-200 font-semibold'
                    : 'text-slate-200'
                }
              >
                {log.code}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
