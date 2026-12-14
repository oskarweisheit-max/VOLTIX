import { ScooterDeviceProfile } from './profiles';

/**
 * Documented Xiaomi M365 / Ninebot serial protocol framing.
 *
 * Frame layout:
 *   [Header0, Header1, PayloadLen, DestAddr, Command, Register/SubCmd, ...Payload, ChecksumLo, ChecksumHi]
 *   Checksum = (~sum(bytes[2 .. end-2])) & 0xFFFF  (little-endian)
 */

export const PROTOCOL_ADDR = {
  APP_TO_ESC: 0x20,
  APP_TO_BLE: 0x21,
  APP_TO_BMS: 0x22,
  ESC_TO_APP: 0x23,
  BLE_TO_APP: 0x24,
  BMS_TO_APP: 0x25,
} as const;

export const PROTOCOL_CMD = {
  READ: 0x01,
  WRITE: 0x02,
  IAP_BEGIN: 0x07,
  IAP_TRANS: 0x08,
  IAP_VERIFY: 0x09,
  MCU_RESET: 0x0a,
} as const;

export type FirmwareTargetMcu = 'ESC' | 'BLE' | 'BMS';

export const TARGET_MCU_ADDR: Record<FirmwareTargetMcu, number> = {
  ESC: PROTOCOL_ADDR.APP_TO_ESC,
  BLE: PROTOCOL_ADDR.APP_TO_BLE,
  BMS: PROTOCOL_ADDR.APP_TO_BMS,
};

/**
 * Documented IAP error response codes returned by Xiaomi / Ninebot bootloaders.
 */
export const IAP_ERROR_CODES: Record<number, { de: string; en: string }> = {
  0x01: { de: 'Firmware-Datei zu groß (IAPERROR_SIZE)', en: 'Firmware image exceeds flash size (IAPERROR_SIZE)' },
  0x02: { de: 'Flash-Löschung fehlgeschlagen (IAPERROR_ERASE)', en: 'Flash sector erase failed (IAPERROR_ERASE)' },
  0x03: { de: 'Flash-Schreibfehler (IAPERROR_WRITEFLASH)', en: 'Flash write failed (IAPERROR_WRITEFLASH)' },
  0x04: {
    de: 'Bootloader gesperrt / Hersteller-Authentifizierung erforderlich (IAPERROR_UNLOCK)',
    en: 'Bootloader locked / vendor authentication required (IAPERROR_UNLOCK)',
  },
  0x07: { de: 'Ungültiges Blockformat / Ausrichtung (IAPERROR_FORM)', en: 'Invalid block alignment or format (IAPERROR_FORM)' },
  0x08: { de: 'Block-Prüfsumme fehlerhaft (IAPERROR_CRC)', en: 'Block CRC verification failed (IAPERROR_CRC)' },
  0x09: { de: 'Unerwarteter Bootloader-Reset (IAPERROR_RESET)', en: 'Unexpected bootloader reset (IAPERROR_RESET)' },
};

/**
 * Documented read-only telemetry registers (length in bytes).
 */
export const TELEMETRY_REGISTERS = {
  // Controller (ESC)
  ESC_ERROR_CODE: { addr: PROTOCOL_ADDR.APP_TO_ESC, reg: 0xb0, len: 2 },
  ESC_VERSION: { addr: PROTOCOL_ADDR.APP_TO_ESC, reg: 0x1a, len: 2 },
  ESC_ODOMETER: { addr: PROTOCOL_ADDR.APP_TO_ESC, reg: 0xb9, len: 4 }, // meters
  ESC_CONTROLLER_TEMP: { addr: PROTOCOL_ADDR.APP_TO_ESC, reg: 0xbb, len: 2 }, // 0.1 C
  // Battery Management System (BMS)
  BMS_VERSION: { addr: PROTOCOL_ADDR.APP_TO_BMS, reg: 0x17, len: 2 },
  BMS_PERCENT: { addr: PROTOCOL_ADDR.APP_TO_BMS, reg: 0x32, len: 2 }, // %
  BMS_VOLTAGE: { addr: PROTOCOL_ADDR.APP_TO_BMS, reg: 0x34, len: 2 }, // 0.01 V
  BMS_TEMPERATURE: { addr: PROTOCOL_ADDR.APP_TO_BMS, reg: 0x35, len: 2 }, // bytes = temp + 20 C
} as const;

export interface ParsedFrame {
  protocol: 'xiaomi_m365' | 'ninebot_nb';
  address: number;
  command: number;
  register: number;
  payload: Uint8Array;
  checksumValid: boolean;
}

export interface PartialTelemetryUpdate {
  batteryPercent?: number;
  voltageV?: number;
  batteryTempC?: number;
  controllerTempC?: number;
  odometerKm?: number;
  errorCode?: number;
  escVersion?: string;
  bmsVersion?: string;
}

export function computeChecksum(bytes: number[] | Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    sum += bytes[i];
  }
  return (~sum) & 0xffff;
}

function wrapProtocolFrame(
  profile: ScooterDeviceProfile,
  address: number,
  command: number,
  registerOrIndex: number,
  payload: number[] | Uint8Array
): Uint8Array | null {
  if (!profile.frameHeader) return null;
  const [h0, h1] = profile.frameHeader;
  const body = new Uint8Array(4 + payload.length);
  body[0] = payload.length & 0xff;
  body[1] = address & 0xff;
  body[2] = command & 0xff;
  body[3] = registerOrIndex & 0xff;
  body.set(payload, 4);

  const checksum = computeChecksum(body);
  const frame = new Uint8Array(2 + body.length + 2);
  frame[0] = h0;
  frame[1] = h1;
  frame.set(body, 2);
  frame[2 + body.length] = checksum & 0xff;
  frame[3 + body.length] = (checksum >> 8) & 0xff;
  return frame;
}

export function buildReadFrame(
  profile: ScooterDeviceProfile,
  address: number,
  register: number,
  readLength: number
): Uint8Array | null {
  return wrapProtocolFrame(profile, address, PROTOCOL_CMD.READ, register, [readLength & 0xff]);
}

export function buildWriteRegisterFrame(
  profile: ScooterDeviceProfile,
  address: number,
  register: number,
  valueUint16: number
): Uint8Array | null {
  return wrapProtocolFrame(profile, address, PROTOCOL_CMD.WRITE, register, [
    valueUint16 & 0xff,
    (valueUint16 >> 8) & 0xff,
  ]);
}

export function buildIapBeginFrame(
  profile: ScooterDeviceProfile,
  target: FirmwareTargetMcu,
  totalSize: number
): Uint8Array | null {
  const payload = [
    totalSize & 0xff,
    (totalSize >> 8) & 0xff,
    (totalSize >> 16) & 0xff,
    (totalSize >> 24) & 0xff,
  ];
  return wrapProtocolFrame(profile, TARGET_MCU_ADDR[target], PROTOCOL_CMD.IAP_BEGIN, 0x00, payload);
}

export function buildIapDataFrame(
  profile: ScooterDeviceProfile,
  target: FirmwareTargetMcu,
  blockIndex: number,
  chunk: Uint8Array
): Uint8Array | null {
  return wrapProtocolFrame(
    profile,
    TARGET_MCU_ADDR[target],
    PROTOCOL_CMD.IAP_TRANS,
    blockIndex & 0xff,
    chunk
  );
}

export function buildIapVerifyFrame(
  profile: ScooterDeviceProfile,
  target: FirmwareTargetMcu,
  totalSize: number,
  crc32: number
): Uint8Array | null {
  const payload = [
    totalSize & 0xff,
    (totalSize >> 8) & 0xff,
    (totalSize >> 16) & 0xff,
    (totalSize >> 24) & 0xff,
    crc32 & 0xff,
    (crc32 >> 8) & 0xff,
    (crc32 >> 16) & 0xff,
    (crc32 >> 24) & 0xff,
  ];
  return wrapProtocolFrame(profile, TARGET_MCU_ADDR[target], PROTOCOL_CMD.IAP_VERIFY, 0x00, payload);
}

export function buildMcuResetFrame(
  profile: ScooterDeviceProfile,
  target: FirmwareTargetMcu
): Uint8Array | null {
  return wrapProtocolFrame(profile, TARGET_MCU_ADDR[target], PROTOCOL_CMD.MCU_RESET, 0x00, [0x01, 0x00]);
}

export function formatVersionBCD(lo: number, hi: number): string {
  const major = hi & 0x0f;
  const minor = (lo >> 4) & 0x0f;
  const patch = lo & 0x0f;
  return `${major}.${minor}.${patch}`;
}

export function parseIncomingBuffer(buffer: Uint8Array): ParsedFrame[] {
  const frames: ParsedFrame[] = [];
  let offset = 0;

  while (offset + 6 <= buffer.length) {
    const b0 = buffer[offset];
    const b1 = buffer[offset + 1];

    const isXiaomi = b0 === 0x55 && b1 === 0xaa;
    const isNinebot = b0 === 0x5a && b1 === 0xa5;

    if (!isXiaomi && !isNinebot) {
      offset += 1;
      continue;
    }

    const payloadLen = buffer[offset + 2];
    const totalLen = payloadLen + 8;
    if (offset + totalLen > buffer.length) {
      break;
    }

    const address = buffer[offset + 3];
    const command = buffer[offset + 4];
    const register = buffer[offset + 5];
    const payload = buffer.slice(offset + 6, offset + 6 + payloadLen);

    const bodyForChecksum = buffer.slice(offset + 2, offset + 6 + payloadLen);
    const expected = computeChecksum(bodyForChecksum);
    const received = buffer[offset + 6 + payloadLen] | (buffer[offset + 7 + payloadLen] << 8);

    frames.push({
      protocol: isXiaomi ? 'xiaomi_m365' : 'ninebot_nb',
      address,
      command,
      register,
      payload,
      checksumValid: expected === received,
    });

    offset += totalLen;
  }

  return frames;
}

export function decodeTelemetryFrame(frame: ParsedFrame): PartialTelemetryUpdate | null {
  if (!frame.checksumValid || frame.payload.length < 2) return null;
  if (frame.command !== PROTOCOL_CMD.READ) return null;

  const dv = new DataView(frame.payload.buffer, frame.payload.byteOffset, frame.payload.byteLength);

  if (frame.address === PROTOCOL_ADDR.ESC_TO_APP || frame.address === PROTOCOL_ADDR.APP_TO_ESC) {
    if (frame.register === TELEMETRY_REGISTERS.ESC_ERROR_CODE.reg) {
      return { errorCode: dv.getUint16(0, true) };
    }
    if (frame.register === TELEMETRY_REGISTERS.ESC_VERSION.reg) {
      return { escVersion: formatVersionBCD(frame.payload[0], frame.payload[1]) };
    }
    if (frame.register === TELEMETRY_REGISTERS.ESC_CONTROLLER_TEMP.reg) {
      return { controllerTempC: dv.getInt16(0, true) / 10 };
    }
    if (frame.register === TELEMETRY_REGISTERS.ESC_ODOMETER.reg && frame.payload.length >= 4) {
      return { odometerKm: dv.getUint32(0, true) / 1000 };
    }
  }

  if (frame.address === PROTOCOL_ADDR.BMS_TO_APP || frame.address === PROTOCOL_ADDR.APP_TO_BMS) {
    if (frame.register === TELEMETRY_REGISTERS.BMS_VERSION.reg) {
      return { bmsVersion: formatVersionBCD(frame.payload[0], frame.payload[1]) };
    }
    if (frame.register === TELEMETRY_REGISTERS.BMS_PERCENT.reg) {
      const pct = dv.getUint16(0, true);
      if (pct >= 0 && pct <= 100) return { batteryPercent: pct };
    }
    if (frame.register === TELEMETRY_REGISTERS.BMS_VOLTAGE.reg) {
      const volts = dv.getUint16(0, true) / 100;
      if (volts > 0 && volts < 120) return { voltageV: volts };
    }
    if (frame.register === TELEMETRY_REGISTERS.BMS_TEMPERATURE.reg) {
      const t1 = frame.payload[0] - 20;
      const t2 = frame.payload[1] - 20;
      const valid = [t1, t2].filter((t) => t > -30 && t < 120);
      if (valid.length > 0) {
        const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
        return { batteryTempC: Math.round(avg * 10) / 10 };
      }
    }
  }

  return null;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
}
