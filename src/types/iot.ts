export type LedColorId = 'warm-white' | 'cool-blue' | 'red-alert';

export type FanSpeed = 0 | 1 | 2 | 3;

export interface LedColorOption {
  id: LedColorId;
  label: string;
  shortLabel: string;
  hex: string;
  glowHex: string;
  swatchClass: string;
}

export const LED_COLOR_OPTIONS: LedColorOption[] = [
  {
    id: 'warm-white',
    label: '웜화이트',
    shortLabel: 'WARM',
    hex: '#fef08a',
    glowHex: '#f59e0b',
    swatchClass: 'bg-amber-300 border-amber-500',
  },
  {
    id: 'cool-blue',
    label: '쿨블루',
    shortLabel: 'BLUE',
    hex: '#60a5fa',
    glowHex: '#2563eb',
    swatchClass: 'bg-blue-400 border-blue-600',
  },
  {
    id: 'red-alert',
    label: '레드 경고등',
    shortLabel: 'RED',
    hex: '#f87171',
    glowHex: '#dc2626',
    swatchClass: 'bg-red-500 border-red-700',
  },
];

export const FAN_SPEED_LEVELS: {
  level: FanSpeed;
  label: string;
  shortLabel: string;
  pwm: number;
}[] = [
  { level: 0, label: '정지(0)', shortLabel: 'OFF', pwm: 0 },
  { level: 1, label: '약풍(1)', shortLabel: 'LOW', pwm: 90 },
  { level: 2, label: '중풍(2)', shortLabel: 'MID', pwm: 180 },
  { level: 3, label: '강풍(3)', shortLabel: 'HIGH', pwm: 255 },
];

export interface SerialPacket {
  id: number;
  time: string;
  packet: string;
  direction: 'TX' | 'RX';
  pin: string;
}

export interface FirmwareLog {
  id: number;
  time: string;
  pin: string;
  code: string;
  level: 'info' | 'warn' | 'alert';
}

export type SerialConnectionStatus = 'simulator' | 'connecting' | 'connected' | 'error';
