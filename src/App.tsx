import { useCallback, useEffect, useRef, useState } from 'react';
import { HeaderBanner } from './components/HeaderBanner';
import { SmartHomeController } from './components/SmartHomeController';
import { ArduinoCircuitView } from './components/ArduinoCircuitView';
import {
  FAN_SPEED_LEVELS,
  LED_COLOR_OPTIONS,
  type FanSpeed,
  type FirmwareLog,
  type LedColorId,
  type SerialConnectionStatus,
  type SerialPacket,
} from './types/iot';
import {
  connectArduinoSerial,
  disconnectArduinoSerial,
  isWebSerialSupported,
  writeSerialLine,
  type SerialConnectionHandle,
} from './utils/webSerial';

function getTimeString(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function createInitialPackets(): SerialPacket[] {
  const t = getTimeString();
  return [
    { id: 2, time: t, direction: 'RX', pin: 'SYSTEM', packet: 'ARDUINO_UNO_READY:9600' },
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
      code: 'Serial.begin(9600); // UART 통신 초기화 완료',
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

  const [connectionStatus, setConnectionStatus] =
    useState<SerialConnectionStatus>('simulator');
  const [serialError, setSerialError] = useState<string | null>(null);
  const [txBlink, setTxBlink] = useState(false);
  const [rxBlink, setRxBlink] = useState(false);

  const serialHandleRef = useRef<SerialConnectionHandle | null>(null);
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

  const sendToHardware = useCallback((command: string) => {
    if (!serialHandleRef.current) return;
    writeSerialLine(serialHandleRef.current, command).catch(() => {
      setConnectionStatus('error');
      setSerialError('시리얼 전송 오류: USB 연결을 확인하세요.');
    });
  }, []);

  // Auto-cooling MCU feedback helper (called directly from event handlers)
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
        sendToHardware('FAN:3');
        sendToHardware('LED:255');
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
          sendToHardware('FAN:0');
          sendToHardware('LED:0');
        }
      }
    },
    [pushPacket, pushFirmwareLog, sendToHardware]
  );

  // Handlers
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
    sendToHardware(`LED:${pwm}`);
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
    sendToHardware(`LED:${pwm}`);
  };

  const handleChangeFanSpeed = (speed: FanSpeed) => {
    setFanSpeed(speed);
    const info = FAN_SPEED_LEVELS[speed];

    pushPacket('TX', 'PIN 9', `PIN9_PWM:${info.pwm}`);
    pushFirmwareLog(
      'PIN 9',
      `analogWrite(9, ${info.pwm}); // Cooling Fan ${info.label}`
    );
    sendToHardware(`FAN:${speed}`);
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

  const handleConnectToggle = async () => {
    if (connectionStatus === 'connected') {
      await disconnectArduinoSerial(serialHandleRef.current);
      serialHandleRef.current = null;
      setConnectionStatus('simulator');
      setSerialError(null);
      pushFirmwareLog('USB', '시리얼 포트 연결 해제 -> 가상 시뮬레이터 모드 전환');
      return;
    }

    if (!isWebSerialSupported()) {
      setSerialError('Chrome/Edge 브라우저에서만 Web Serial을 지원합니다.');
      pushFirmwareLog(
        'USB',
        'Web Serial API 미지원 브라우저 -> 가상 시뮬레이터 모드로 동작',
        'warn'
      );
      return;
    }

    setConnectionStatus('connecting');
    setSerialError(null);
    try {
      const handle = await connectArduinoSerial(9600);
      serialHandleRef.current = handle;
      setConnectionStatus('connected');
      pushPacket('RX', 'USB', 'SERIAL_CONNECTED:9600');
      pushFirmwareLog('USB', '아두이노 실물 보드 연결 성공! (9600 baud)');
    } catch (err) {
      setConnectionStatus('simulator');
      const msg =
        err instanceof Error ? err.message : '아두이노 USB 연결이 취소되었습니다.';
      setSerialError(msg);
      pushFirmwareLog('USB', `연결 취소/실패: ${msg}`, 'warn');
    }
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
    sendToHardware('LED:0');
    sendToHardware('FAN:0');
  };

  useEffect(() => {
    return () => {
      disconnectArduinoSerial(serialHandleRef.current);
    };
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <HeaderBanner
        connectionStatus={connectionStatus}
        serialError={serialError}
        onConnectToggle={handleConnectToggle}
        onReset={handleReset}
      />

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
    </div>
  );
}

export default App;
