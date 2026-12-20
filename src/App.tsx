import { useCallback, useRef, useState } from 'react';
import { HeaderBanner } from './components/HeaderBanner';
import { SmartHomeController } from './components/SmartHomeController';
import { ArduinoCircuitView } from './components/ArduinoCircuitView';
import { ScreenTourOverlay } from './components/ScreenTourOverlay';
import { StartScreen } from './components/StartScreen';
import {
  FAN_SPEED_LEVELS,
  LED_COLOR_OPTIONS,
  type FanSpeed,
  type FirmwareLog,
  type LedColorId,
  type SerialPacket,
} from './types/iot';

function getTimeString(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function createInitialPackets(): SerialPacket[] {
  const t = getTimeString();
  return [
    { id: 2, time: t, direction: 'RX', pin: 'SYSTEM', packet: 'VIRTUAL_UNO_READY:9600' },
    { id: 1, time: t, direction: 'TX', pin: 'SYSTEM', packet: 'INIT_PINS:D11,D9,A0' },
  ];
}

function createInitialLogs(): FirmwareLog[] {
  const t = getTimeString();
  return [
    {
      id: 2,
      time: t,
      pin: 'SETUP',
      code: 'Serial.begin(9600); // 가상 시뮬레이터 UART 통신 초기화',
      level: 'info',
    },
    {
      id: 1,
      time: t,
      pin: 'SETUP',
      code: 'pinMode(11, OUTPUT); pinMode(9, OUTPUT); pinMode(A0, INPUT);',
      level: 'info',
    },
  ];
}

export function App() {
  const [ledOn, setLedOn] = useState(false);
  const [ledColor, setLedColor] = useState<LedColorId>('warm-white');
  const [ledBrightness, setLedBrightness] = useState(80);
  const [fanSpeed, setFanSpeed] = useState<FanSpeed>(0);
  const [temperature, setTemperature] = useState(24.0);
  const [autoCooling, setAutoCooling] = useState(false);

  const [serialPackets, setSerialPackets] = useState<SerialPacket[]>(createInitialPackets);
  const [firmwareLogs, setFirmwareLogs] = useState<FirmwareLog[]>(createInitialLogs);

  const [txBlink, setTxBlink] = useState(false);
  const [rxBlink, setRxBlink] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [tourOpen, setTourOpen] = useState(true);

  const logIdRef = useRef(10);
  const prevAutoTriggeredRef = useRef(false);

  const isAutoTriggered = autoCooling && temperature >= 28;

  const triggerLedBlink = useCallback((type: 'TX' | 'RX') => {
    if (type === 'TX') {
      setTxBlink(true);
      window.setTimeout(() => setTxBlink(false), 220);
    } else {
      setRxBlink(true);
      window.setTimeout(() => setRxBlink(false), 220);
    }
  }, []);

  const pushPacket = useCallback(
    (direction: 'TX' | 'RX', pin: string, packet: string) => {
      const id = ++logIdRef.current;
      const time = getTimeString();
      setSerialPackets((prev) => [{ id, time, direction, pin, packet }, ...prev].slice(0, 30));
      triggerLedBlink(direction);
    },
    [triggerLedBlink]
  );

  const pushFirmwareLog = useCallback(
    (pin: string, code: string, level: FirmwareLog['level'] = 'info') => {
      const id = ++logIdRef.current;
      const time = getTimeString();
      setFirmwareLogs((prev) => [{ id, time, pin, code, level }, ...prev].slice(0, 30));
    },
    []
  );

  // Auto-cooling virtual MCU feedback helper
  const evaluateAutoCooling = useCallback(
    (nextAutoCooling: boolean, nextTemp: number) => {
      const triggered = nextAutoCooling && nextTemp >= 28;
      const wasTriggered = prevAutoTriggeredRef.current;

      if (triggered && !wasTriggered) {
        prevAutoTriggeredRef.current = true;
        setFanSpeed(3);
        setLedOn(true);
        setLedColor('red-alert');
        setLedBrightness(100);

        pushPacket('TX', 'PIN 9', 'PIN9_PWM:255');
        pushPacket('TX', 'PIN 11', 'PIN11_PWM:255');
        pushFirmwareLog(
          'PIN A0',
          `analogRead(A0) -> ${nextTemp.toFixed(1)}°C (Auto Cooling ON: Fan=HIGH, RedLED=ON)`,
          'alert'
        );
      } else if (!triggered && wasTriggered) {
        prevAutoTriggeredRef.current = false;
        if (nextAutoCooling && nextTemp < 28) {
          setFanSpeed(0);
          setLedOn(false);
          pushPacket('TX', 'PIN 9', 'PIN9_PWM:0');
          pushPacket('TX', 'PIN 11', 'PIN11_PWM:0');
          pushFirmwareLog(
            'PIN A0',
            `analogRead(A0) -> ${nextTemp.toFixed(1)}°C (28°C 미만 복귀 -> 자동 냉방 대기)`,
            'info'
          );
        }
      }
    },
    [pushPacket, pushFirmwareLog]
  );

  const handleToggleLed = () => {
    const nextOn = !ledOn;
    setLedOn(nextOn);
    const pwm = nextOn ? Math.round((ledBrightness / 100) * 255) : 0;
    const colorLabel =
      LED_COLOR_OPTIONS.find((c) => c.id === ledColor)?.label ?? ledColor;

    pushPacket('TX', 'PIN 11', `PIN11_PWM:${pwm}`);
    pushFirmwareLog(
      'PIN 11',
      `analogWrite(11, ${pwm}); // LED ${nextOn ? `${colorLabel} ${ledBrightness}%` : 'OFF'}`
    );
  };

  const handleChangeLedColor = (color: LedColorId) => {
    setLedColor(color);
    const colorLabel =
      LED_COLOR_OPTIONS.find((c) => c.id === color)?.label ?? color;
    const pwm = ledOn ? Math.round((ledBrightness / 100) * 255) : 0;

    pushPacket('TX', 'PIN 11', `PIN11_COLOR:${color.toUpperCase()}`);
    pushFirmwareLog(
      'PIN 11',
      `setLedColor("${colorLabel}"); // PWM=${pwm}`
    );
  };

  const handleChangeLedBrightness = (brightness: number) => {
    setLedBrightness(brightness);
    const effectiveOn = brightness > 0 ? true : ledOn;
    if (brightness > 0 && !ledOn) {
      setLedOn(true);
    }
    const pwm = effectiveOn ? Math.round((brightness / 100) * 255) : 0;

    pushPacket('TX', 'PIN 11', `PIN11_PWM:${pwm}`);
    pushFirmwareLog(
      'PIN 11',
      `analogWrite(11, ${pwm}); // LED Brightness ${brightness}%`
    );
  };

  const handleChangeFanSpeed = (speed: FanSpeed) => {
    setFanSpeed(speed);
    const info = FAN_SPEED_LEVELS[speed];

    pushPacket('TX', 'PIN 9', `PIN9_PWM:${info.pwm}`);
    pushFirmwareLog(
      'PIN 9',
      `analogWrite(9, ${info.pwm}); // Cooling Fan ${info.label}`
    );
  };

  const handleChangeTemperature = (temp: number) => {
    setTemperature(temp);
    pushPacket('RX', 'PIN A0', `PIN_A0_READ:${temp.toFixed(1)}C`);
    pushFirmwareLog(
      'PIN A0',
      `analogRead(A0) -> ${temp.toFixed(1)}°C${
        autoCooling && temp >= 28 ? ' (Auto Cooling ON)' : ''
      }`,
      temp >= 28 ? 'warn' : 'info'
    );
    evaluateAutoCooling(autoCooling, temp);
  };

  const handleToggleAutoCooling = () => {
    const next = !autoCooling;
    setAutoCooling(next);
    pushPacket('TX', 'SYSTEM', `AUTO_COOLING:${next ? 'ON' : 'OFF'}`);
    pushFirmwareLog(
      'PIN A0',
      `autoCoolingMode = ${next ? 'true' : 'false'}; // 기준 온도 28.0°C`,
      next ? 'info' : 'warn'
    );
    evaluateAutoCooling(next, temperature);
  };

  const handleReset = () => {
    prevAutoTriggeredRef.current = false;
    setLedOn(false);
    setLedColor('warm-white');
    setLedBrightness(80);
    setFanSpeed(0);
    setTemperature(24.0);
    setAutoCooling(false);
    setSerialPackets(createInitialPackets());
    setFirmwareLogs(createInitialLogs());
  };

  if (!hasStarted) {
    return (
      <StartScreen
        onStart={() => {
          setHasStarted(true);
          setTourOpen(true);
        }}
      />
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <HeaderBanner onReset={handleReset} onOpenTour={() => setTourOpen(true)} />

      <main className="flex-1 min-h-0 flex gap-4 p-4">
        <SmartHomeController
          ledOn={ledOn}
          ledColor={ledColor}
          ledBrightness={ledBrightness}
          fanSpeed={fanSpeed}
          temperature={temperature}
          autoCooling={autoCooling}
          isAutoTriggered={isAutoTriggered}
          serialPackets={serialPackets}
          onToggleLed={handleToggleLed}
          onChangeLedColor={handleChangeLedColor}
          onChangeLedBrightness={handleChangeLedBrightness}
          onChangeFanSpeed={handleChangeFanSpeed}
          onChangeTemperature={handleChangeTemperature}
          onToggleAutoCooling={handleToggleAutoCooling}
        />

        <ArduinoCircuitView
          ledOn={ledOn}
          ledColor={ledColor}
          ledBrightness={ledBrightness}
          fanSpeed={fanSpeed}
          temperature={temperature}
          autoCooling={autoCooling}
          isAutoTriggered={isAutoTriggered}
          txBlink={txBlink}
          rxBlink={rxBlink}
          firmwareLogs={firmwareLogs}
        />
      </main>

      {tourOpen && <ScreenTourOverlay onClose={() => setTourOpen(false)} />}
    </div>
  );
}

export default App;
