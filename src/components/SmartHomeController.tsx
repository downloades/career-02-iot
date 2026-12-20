import React from 'react';
import {
  Fan,
  Lightbulb,
  Power,
  Radio,
  Thermometer,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import {
  FAN_SPEED_LEVELS,
  LED_COLOR_OPTIONS,
  type FanSpeed,
  type LedColorId,
  type SerialPacket,
} from '../types/iot';

interface SmartHomeControllerProps {
  ledOn: boolean;
  ledColor: LedColorId;
  ledBrightness: number;
  fanSpeed: FanSpeed;
  temperature: number;
  autoCooling: boolean;
  isAutoTriggered: boolean;
  serialPackets: SerialPacket[];
  onToggleLed: () => void;
  onChangeLedColor: (color: LedColorId) => void;
  onChangeLedBrightness: (brightness: number) => void;
  onChangeFanSpeed: (speed: FanSpeed) => void;
  onChangeTemperature: (temp: number) => void;
  onToggleAutoCooling: () => void;
}

export const SmartHomeController: React.FC<SmartHomeControllerProps> = ({
  ledOn,
  ledColor,
  ledBrightness,
  fanSpeed,
  temperature,
  autoCooling,
  isAutoTriggered,
  serialPackets,
  onToggleLed,
  onChangeLedColor,
  onChangeLedBrightness,
  onChangeFanSpeed,
  onChangeTemperature,
  onToggleAutoCooling,
}) => {
  const ledPwm = ledOn ? Math.round((ledBrightness / 100) * 255) : 0;
  const fanPwm = FAN_SPEED_LEVELS[fanSpeed].pwm;

  return (
    <section className="w-[42%] h-full flex flex-col gap-2.5 min-h-0">
      {/* Section Header */}
      <div className="flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-5 rounded-full bg-blue-600" />
          <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">
            웹 스마트홈 제어 대시보드{' '}
            <span className="text-xs font-semibold text-slate-500">
              (Software Controller)
            </span>
          </h2>
        </div>
        <span className="text-[11px] font-mono font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
          WEB → MCU TX
        </span>
      </div>

      {/* 1. Smart LED Control */}
      <div
        data-tour="led-control"
        className="bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 shrink-0"
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                ledOn ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'
              }`}
            >
              <Lightbulb className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-800">스마트 조명</h3>
                <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  PIN 11 (PWM)
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Digital / PWM 신호로 밝기 및 색상 제어 (출력: {ledPwm}/255)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLed}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              ledOn
                ? 'bg-blue-600 text-white shadow-xs hover:bg-blue-700'
                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {ledOn ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Color Presets */}
        <div className="grid grid-cols-3 gap-2 mb-2.5">
          {LED_COLOR_OPTIONS.map((option) => {
            const active = ledColor === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeLedColor(option.id)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-full border ${option.swatchClass}`}
                />
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Brightness Slider */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600 w-10 shrink-0">
            밝기
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={ledBrightness}
            onChange={(e) => onChangeLedBrightness(Number(e.target.value))}
            className="kiosk-slider flex-1 bg-slate-200 accent-blue-600"
            style={{
              background: `linear-gradient(to right, #2563eb 0%, #2563eb ${ledBrightness}%, #e2e8f0 ${ledBrightness}%, #e2e8f0 100%)`,
            }}
          />
          <span className="text-xs font-mono font-bold text-slate-800 w-11 text-right">
            {ledBrightness}%
          </span>
        </div>
      </div>

      {/* 2. Smart Cooling Fan */}
      <div
        data-tour="fan-control"
        className="bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 shrink-0"
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                fanSpeed > 0
                  ? 'bg-sky-100 text-sky-600'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <Fan
                className={`w-4.5 h-4.5 ${fanSpeed > 0 ? 'fan-blades-spin' : ''}`}
                style={
                  fanSpeed > 0
                    ? ({
                        '--spin-duration':
                          fanSpeed === 1 ? '1.3s' : fanSpeed === 2 ? '0.65s' : '0.32s',
                      } as React.CSSProperties)
                    : undefined
                }
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-800">스마트 쿨링 팬</h3>
                <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  PIN 9 (PWM)
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                DC 모터 속도 4단계 PWM 제어 (출력: {fanPwm}/255)
              </p>
            </div>
          </div>
          <span
            className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
              fanSpeed > 0
                ? 'bg-sky-50 text-sky-700 border border-sky-200'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {FAN_SPEED_LEVELS[fanSpeed].shortLabel}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {FAN_SPEED_LEVELS.map((item) => {
            const active = fanSpeed === item.level;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => onChangeFanSpeed(item.level)}
                className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? item.level === 0
                      ? 'bg-slate-800 text-white border-slate-900 shadow-xs'
                      : 'bg-sky-600 text-white border-sky-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Auto Temperature Control Mode */}
      <div
        data-tour="temp-control"
        className={`rounded-xl border shadow-2xs p-3.5 shrink-0 transition-colors ${
          isAutoTriggered
            ? 'bg-red-50/70 border-red-300'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                temperature >= 28
                  ? 'bg-red-100 text-red-600'
                  : 'bg-emerald-100 text-emerald-600'
              }`}
            >
              <Thermometer className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-800">
                  자동 온도 제어 모드
                </h3>
                <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  PIN A0 (Analog Input)
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                온도 센서(28°C 이상) 감지 시 MCU가 팬·경고등 자동 제어
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleAutoCooling}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              autoCooling
                ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            자동 냉방 {autoCooling ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Temperature Slider */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600 w-10 shrink-0">
            온도
          </span>
          <input
            type="range"
            min={18}
            max={35}
            step={0.5}
            value={temperature}
            onChange={(e) => onChangeTemperature(Number(e.target.value))}
            className="kiosk-slider slider-amber flex-1 bg-slate-200"
            style={{
              background: `linear-gradient(to right, #10b981 0%, #f59e0b ${
                ((28 - 18) / (35 - 18)) * 100
              }%, #ef4444 100%)`,
            }}
          />
          <span
            className={`text-sm font-mono font-extrabold w-14 text-right ${
              temperature >= 28 ? 'text-red-600' : 'text-emerald-700'
            }`}
          >
            {temperature.toFixed(1)}°C
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 px-13">
          <span>18°C</span>
          <span className="font-semibold text-orange-600">▲ 28°C 자동 냉방 기준</span>
          <span>35°C</span>
        </div>

        {isAutoTriggered && (
          <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            28°C 이상 감지! MCU가 강풍(3) + 레드 경고등을 자동 가동 중입니다.
          </div>
        )}
      </div>

      {/* 4. Real-time Serial Packet Viewer */}
      <div
        data-tour="serial-viewer"
        className="flex-1 min-h-[115px] bg-slate-900 rounded-xl border border-slate-800 shadow-inner flex flex-col overflow-hidden"
      >
        <div className="px-3.5 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-200">
              실시간 시리얼 통신 신호 뷰어
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            UART 9600 bps
          </span>
        </div>
        <div className="flex-1 overflow-y-auto terminal-scroll p-2.5 font-mono text-xs space-y-1">
          {serialPackets.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 text-slate-300 leading-tight"
            >
              <span className="text-slate-500 shrink-0">[{item.time}]</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 ${
                  item.direction === 'TX'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {item.direction}
              </span>
              <span className="text-amber-300 font-semibold">{item.packet}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
