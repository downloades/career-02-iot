// Minimal Web Serial API type definitions for browser-only TypeScript build
export interface WebSerialPort {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  writable: WritableStream<Uint8Array> | null;
}

interface WebSerialNavigator extends Navigator {
  serial?: {
    requestPort(): Promise<WebSerialPort>;
  };
}

export interface SerialConnectionHandle {
  port: WebSerialPort;
  writer: WritableStreamDefaultWriter<Uint8Array>;
}

const textEncoder = new TextEncoder();

export function isWebSerialSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serial' in navigator;
}

export async function connectArduinoSerial(
  baudRate = 9600
): Promise<SerialConnectionHandle> {
  const nav = navigator as WebSerialNavigator;
  if (!nav.serial) {
    throw new Error('이 브라우저는 Web Serial API를 지원하지 않습니다. Chrome 또는 Edge를 사용하세요.');
  }

  const port = await nav.serial.requestPort();
  await port.open({ baudRate });

  if (!port.writable) {
    await port.close();
    throw new Error('아두이노 시리얼 포트에 쓰기 스트림을 열 수 없습니다.');
  }

  const writer = port.writable.getWriter();
  return { port, writer };
}

export async function writeSerialLine(
  handle: SerialConnectionHandle | null,
  line: string
): Promise<void> {
  if (!handle) return;
  const payload = line.endsWith('\n') ? line : `${line}\n`;
  await handle.writer.write(textEncoder.encode(payload));
}

export async function disconnectArduinoSerial(
  handle: SerialConnectionHandle | null
): Promise<void> {
  if (!handle) return;
  try {
    handle.writer.releaseLock();
  } catch {
    // Ignore already-released lock
  }
  try {
    await handle.port.close();
  } catch {
    // Ignore already-closed port
  }
}
