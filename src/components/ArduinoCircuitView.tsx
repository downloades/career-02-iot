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
          Arduino Uno R3 (ATmega328P) — 실시간 핀 신호 추적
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
          viewBox="0 0 860 470"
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

          {/* ==================== JUMPER WIRES (UNDERLAY) ==================== */}
          {/* 1. D11 (~PWM) -> LED (+) */}
          <path
            id="wire-d11"
            d="M 322 112 C 415 112, 455 78, 558 78"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="5"
            strokeLinecap="round"
            opacity={ledActive ? 0.35 : 0.55}
          />
          {ledActive && (
            <path
              d="M 322 112 C 415 112, 455 78, 558 78"
              fill="none"
              stroke={colorOption.glowHex}
              strokeWidth="5.5"
              strokeLinecap="round"
              className="wire-flow-forward"
              style={{ '--flow-duration': ledFlowDuration } as React.CSSProperties}
            />
          )}

          {/* 2. D9 (~PWM) -> Fan (+) */}
          <path
            id="wire-d9"
            d="M 322 162 C 425 162, 455 215, 558 215"
            fill="none"
            stroke="#0284c7"
            strokeWidth="5"
            strokeLinecap="round"
            opacity={fanSpeed > 0 ? 0.35 : 0.55}
          />
          {fanSpeed > 0 && (
            <path
              d="M 322 162 C 425 162, 455 215, 558 215"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5.5"
              strokeLinecap="round"
              className="wire-flow-forward"
              style={{ '--flow-duration': fanFlowDuration } as React.CSSProperties}
            />
          )}

          {/* 3. Digital GND -> LED (-) and Fan (-) */}
          <path
            d="M 322 212 C 405 212, 465 108, 558 108"
            fill="none"
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M 322 212 C 410 212, 465 245, 558 245"
            fill="none"
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* 4. 5V -> Temp Sensor (5V) */}
          <path
            d="M 322 308 C 420 308, 465 348, 558 348"
            fill="none"
            stroke="#ef4444"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* 5. Power GND -> Temp Sensor (GND) */}
          <path
            d="M 322 344 C 420 344, 465 376, 558 376"
            fill="none"
            stroke="#334155"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* 6. A0 (TEMP) <- Temp Sensor (DATA) [Reverse Flow] */}
          <path
            id="wire-a0"
            d="M 322 392 C 425 392, 465 404, 558 404"
            fill="none"
            stroke="#10b981"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.35"
          />
          <path
            d="M 322 392 C 425 392, 465 404, 558 404"
            fill="none"
            stroke={temperature >= 28 ? '#ef4444' : '#34d399'}
            strokeWidth="5.5"
            strokeLinecap="round"
            className="wire-flow-reverse"
            style={
              {
                '--flow-duration': temperature >= 28 ? '0.45s' : '0.85s',
              } as React.CSSProperties
            }
          />

          {/* ==================== ARDUINO UNO R3 BOARD ==================== */}
          <g filter="url(#pcbShadow)">
            {/* Main Blue PCB */}
            <rect
              x="44"
              y="46"
              width="274"
              height="386"
              rx="14"
              fill="#0284c7"
              stroke="#0369a1"
              strokeWidth="3"
            />
            {/* Inner PCB Highlight Border */}
            <rect
              x="52"
              y="54"
              width="258"
              height="370"
              rx="10"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1"
              opacity="0.35"
            />

            {/* Mounting Holes */}
            <circle cx="66" cy="68" r="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="66" cy="410" r="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="296" cy="68" r="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="296" cy="410" r="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

            {/* USB-B Port (Top Left) */}
            <rect
              x="16"
              y="88"
              width="52"
              height="68"
              rx="4"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="2"
            />
            <rect x="22" y="96" width="38" height="52" rx="2" fill="#94a3b8" />
            <text
              x="41"
              y="126"
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#1e293b"
            >
              USB
            </text>

            {/* DC Barrel Jack (Bottom Left) */}
            <rect
              x="18"
              y="328"
              width="52"
              height="52"
              rx="4"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <circle cx="44" cy="354" r="10" fill="#475569" />

            {/* Reset Button */}
            <rect
              x="84"
              y="72"
              width="24"
              height="24"
              rx="4"
              fill="#e2e8f0"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <circle cx="96" cy="84" r="6" fill="#ef4444" />
            <text x="96" y="109" textAnchor="middle" fontSize="8.5" fill="#e0f2fe" fontWeight="bold">
              RESET
            </text>

            {/* 16MHz Crystal */}
            <rect
              x="84"
              y="168"
              width="18"
              height="42"
              rx="9"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.5"
            />

            {/* ATmega328P Microcontroller Chip */}
            <rect
              x="104"
              y="228"
              width="72"
              height="148"
              rx="4"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="2"
            />
            {/* IC Pins */}
            {Array.from({ length: 10 }).map((_, idx) => (
              <React.Fragment key={idx}>
                <rect x="96" y={240 + idx * 13} width="8" height="5" fill="#cbd5e1" />
                <rect x="176" y={240 + idx * 13} width="8" height="5" fill="#cbd5e1" />
              </React.Fragment>
            ))}
            <text
              x="140"
              y="302"
              textAnchor="middle"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#e2e8f0"
              transform="rotate(-90 140 302)"
            >
              ATmega328P-PU
            </text>

            {/* Arduino Branding */}
            <text
              x="155"
              y="125"
              textAnchor="middle"
              fontSize="17"
              fontWeight="900"
              fill="#ffffff"
              letterSpacing="1"
            >
              ARDUINO
            </text>
            <text
              x="155"
              y="144"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="#bae6fd"
              letterSpacing="2"
            >
              UNO R3
            </text>

            {/* Status LEDs on Board: ON, TX, RX */}
            <g transform="translate(92, 190)">
              <circle cx="0" cy="0" r="4.5" fill="#22c55e" />
              <text x="10" y="3.5" fontSize="9" fontWeight="bold" fill="#e0f2fe">
                ON
              </text>
              <circle
                cx="38"
                cy="0"
                r="4.5"
                fill={txBlink ? '#facc15' : '#475569'}
              />
              <text x="48" y="3.5" fontSize="9" fontWeight="bold" fill="#e0f2fe">
                TX
              </text>
              <circle
                cx="76"
                cy="0"
                r="4.5"
                fill={rxBlink ? '#38bdf8' : '#475569'}
              />
              <text x="86" y="3.5" fontSize="9" fontWeight="bold" fill="#e0f2fe">
                RX
              </text>
            </g>

            {/* DIGITAL PINS HEADER BOX */}
            <rect
              x="212"
              y="84"
              width="102"
              height="152"
              rx="6"
              fill="#0f172a"
              fillOpacity="0.35"
              stroke="#7dd3fc"
              strokeWidth="1"
              strokeOpacity="0.5"
            />
            <text
              x="263"
              y="98"
              textAnchor="middle"
              fontSize="9"
              fontWeight="bold"
              fill="#bae6fd"
            >
              DIGITAL (PWM ~)
            </text>

            {/* D11 (~PWM) Pin */}
            <text
              x="294"
              y="116"
              textAnchor="end"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#fde047"
            >
              D11 (~PWM)
            </text>
            <rect x="300" y="103" width="16" height="18" rx="2" fill="#0f172a" />
            <rect x="310" y="106" width="14" height="12" rx="2" fill="#f59e0b" />

            {/* D9 (~PWM) Pin */}
            <text
              x="294"
              y="166"
              textAnchor="end"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#7dd3fc"
            >
              D9 (~PWM)
            </text>
            <rect x="300" y="153" width="16" height="18" rx="2" fill="#0f172a" />
            <rect x="310" y="156" width="14" height="12" rx="2" fill="#0284c7" />

            {/* Digital GND Pin */}
            <text
              x="294"
              y="216"
              textAnchor="end"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#e2e8f0"
            >
              GND
            </text>
            <rect x="300" y="203" width="16" height="18" rx="2" fill="#0f172a" />
            <rect x="310" y="206" width="14" height="12" rx="2" fill="#334155" />

            {/* POWER & ANALOG PINS HEADER BOX */}
            <rect
              x="212"
              y="276"
              width="102"
              height="134"
              rx="6"
              fill="#0f172a"
              fillOpacity="0.35"
              stroke="#7dd3fc"
              strokeWidth="1"
              strokeOpacity="0.5"
            />
            <text
              x="263"
              y="290"
              textAnchor="middle"
              fontSize="9"
              fontWeight="bold"
              fill="#bae6fd"
            >
              POWER &amp; ANALOG
            </text>

            {/* 5V Pin */}
            <text
              x="294"
              y="312"
              textAnchor="end"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#fca5a5"
            >
              5V
            </text>
            <rect x="300" y="299" width="16" height="18" rx="2" fill="#0f172a" />
            <rect x="310" y="302" width="14" height="12" rx="2" fill="#ef4444" />

            {/* Power GND Pin */}
            <text
              x="294"
              y="348"
              textAnchor="end"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#e2e8f0"
            >
              GND
            </text>
            <rect x="300" y="335" width="16" height="18" rx="2" fill="#0f172a" />
            <rect x="310" y="338" width="14" height="12" rx="2" fill="#334155" />

            {/* A0 (TEMP) Pin */}
            <text
              x="294"
              y="396"
              textAnchor="end"
              fontSize="11.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#6ee7b7"
            >
              A0 (TEMP)
            </text>
            <rect x="300" y="383" width="16" height="18" rx="2" fill="#0f172a" />
            <rect x="310" y="386" width="14" height="12" rx="2" fill="#10b981" />
          </g>

          {/* ==================== COMPONENT 1: RGB SMART LED MODULE ==================== */}
          <g filter="url(#moduleShadow)">
            <rect
              x="560"
              y="28"
              width="270"
              height="116"
              rx="12"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Pin Headers on Left Edge */}
            <rect x="550" y="71" width="14" height="14" rx="2" fill="#f59e0b" />
            <text x="572" y="82" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#b45309">
              + (D11)
            </text>
            <rect x="550" y="101" width="14" height="14" rx="2" fill="#334155" />
            <text x="572" y="112" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#475569">
              - (GND)
            </text>

            {/* Title & Live Value */}
            <text x="635" y="52" fontSize="13" fontWeight="800" fill="#1e293b">
              RGB 스마트 LED 모듈
            </text>
            <text x="635" y="72" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#475569">
              상태: {ledActive ? `ON (${colorOption.label})` : 'OFF'}
            </text>
            <text x="635" y="90" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#2563eb">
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
              {/* LED Base */}
              <rect x="765" y="96" width="38" height="12" rx="3" fill="#94a3b8" />
              {/* LED Dome */}
              <path
                d="M 768 96 L 768 68 A 16 16 0 0 1 800 68 L 800 96 Z"
                fill="url(#ledGlowGrad)"
                stroke={ledActive ? colorOption.glowHex : '#cbd5e1'}
                strokeWidth="2"
                opacity={ledOpacity}
              />
              {/* Specular Highlight */}
              <ellipse cx="778" cy="66" rx="4" ry="7" fill="#ffffff" opacity="0.65" />
            </g>
          </g>

          {/* ==================== COMPONENT 2: DC COOLING FAN MOTOR ==================== */}
          <g filter="url(#moduleShadow)">
            <rect
              x="560"
              y="166"
              width="270"
              height="122"
              rx="12"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Pin Headers on Left Edge */}
            <rect x="550" y="208" width="14" height="14" rx="2" fill="#0284c7" />
            <text x="572" y="219" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0369a1">
              + (D9)
            </text>
            <rect x="550" y="238" width="14" height="14" rx="2" fill="#334155" />
            <text x="572" y="249" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#475569">
              - (GND)
            </text>

            {/* Title & Live Value */}
            <text x="635" y="192" fontSize="13" fontWeight="800" fill="#1e293b">
              DC 쿨링 팬 모터
            </text>
            <text x="635" y="212" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#475569">
              속도: {FAN_SPEED_LEVELS[fanSpeed].label}
            </text>
            <text x="635" y="230" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#0284c7">
              PWM: {fanPwm} / 255
            </text>

            {/* Fan Shroud & Spinning Blades */}
            <g transform="translate(784, 227)">
              <circle
                cx="0"
                cy="0"
                r="40"
                fill="#f1f5f9"
                stroke={fanSpeed > 0 ? '#0284c7' : '#94a3b8'}
                strokeWidth="3"
              />
              <circle cx="0" cy="0" r="34" fill="#e2e8f0" />

              {/* Rotating Propeller Blades */}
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
              x="560"
              y="310"
              width="270"
              height="122"
              rx="12"
              fill="#ffffff"
              stroke={temperature >= 28 ? '#fca5a5' : '#cbd5e1'}
              strokeWidth="2"
            />
            {/* Pin Headers on Left Edge */}
            <rect x="550" y="341" width="14" height="14" rx="2" fill="#ef4444" />
            <text x="572" y="352" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#dc2626">
              VCC (5V)
            </text>
            <rect x="550" y="369" width="14" height="14" rx="2" fill="#334155" />
            <text x="572" y="380" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#475569">
              GND
            </text>
            <rect x="550" y="397" width="14" height="14" rx="2" fill="#10b981" />
            <text x="572" y="408" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#059669">
              DATA (A0)
            </text>

            {/* Title & Live Value */}
            <text x="642" y="336" fontSize="13" fontWeight="800" fill="#1e293b">
              온도 센서 모듈
            </text>
            <text
              x="642"
              y="362"
              fontSize="18"
              fontFamily="monospace"
              fontWeight="900"
              fill={temperature >= 28 ? '#dc2626' : '#059669'}
            >
              {temperature.toFixed(1)}°C
            </text>
            <text x="642" y="382" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#475569">
              ADC: {adcValue} / 1023
            </text>
            <text x="642" y="400" fontSize="10.5" fontWeight="700" fill="#059669">
              ← A0 핀으로 데이터 전송 중
            </text>

            {/* Sensor Blue Housing Icon */}
            <g transform="translate(762, 344)">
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
              {/* Sensor Grille */}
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
        </svg>
      </div>

      {/* Bottom Embedded Firmware Log Console */}
      <div className="h-32 shrink-0 bg-slate-900 rounded-xl border border-slate-800 shadow-inner flex flex-col overflow-hidden">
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
