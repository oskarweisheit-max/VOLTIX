import JSZip from 'jszip';
import { FirmwareTargetMcu } from './protocol';

export interface ParsedFirmwarePackage {
  fileName: string;
  fileType: 'zip' | 'bin';
  targetMcu: FirmwareTargetMcu;
  scooterHint: string | null;
  versionLabel: string | null;
  encrypted: boolean;
  sizeBytes: number;
  crc32Hex: string;
  sha256Short: string;
  isEightByteAligned: boolean;
  stm32VectorLooksValid: boolean;
  payload: Uint8Array;
  infoJsonRaw: Record<string, unknown> | null;
  binaryEntryName: string;
  warnings: string[];
}

function computeCrc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc ^= data[i];
    for (let j = 0; j < 8; j += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function computeSha256Short(data: Uint8Array): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return '—';
  const digest = await crypto.subtle.digest('SHA-256', data.buffer as ArrayBuffer);
  return Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
}

function checkStm32VectorTable(bytes: Uint8Array): boolean {
  if (bytes.length < 8) return false;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const initialSp = dv.getUint32(0, true);
  const resetVector = dv.getUint32(4, true);
  // STM32 SRAM typically starts at 0x2000xxxx; Flash starts at 0x0800xxxx
  const spInSram = initialSp >= 0x20000000 && initialSp <= 0x20040000;
  const resetInFlash = resetVector >= 0x08000000 && resetVector <= 0x08100000;
  return spInSram && resetInFlash;
}

function inferTargetMcu(hint: string): FirmwareTargetMcu {
  const lower = hint.toLowerCase();
  if (lower.includes('ble') || lower.includes('dash')) return 'BLE';
  if (lower.includes('bms') || lower.includes('bat')) return 'BMS';
  return 'ESC';
}

export async function parseFirmwareFile(
  file: File,
  fallbackTarget: FirmwareTargetMcu = 'ESC'
): Promise<ParsedFirmwarePackage> {
  const lowerName = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();
  const warnings: string[] = [];

  if (lowerName.endsWith('.zip')) {
    const zip = await JSZip.loadAsync(buffer);
    let infoJson: Record<string, unknown> | null = null;

    const infoFile = zip.file('info.json');
    if (infoFile) {
      try {
        const text = await infoFile.async('string');
        infoJson = JSON.parse(text) as Record<string, unknown>;
      } catch {
        warnings.push('info.json konnte nicht geparst werden.');
      }
    } else {
      warnings.push('Keine info.json im ZIP-Archiv gefunden.');
    }

    // Look for .bin.enc or .bin inside zip
    const entries = Object.values(zip.files).filter((entry) => !entry.dir);
    const binEntry =
      entries.find((e) => e.name.toLowerCase().endsWith('firm.bin')) ||
      entries.find((e) => e.name.toLowerCase().endsWith('firm.bin.enc')) ||
      entries.find((e) => e.name.toLowerCase().endsWith('.bin')) ||
      entries.find((e) => e.name.toLowerCase().endsWith('.bin.enc'));

    if (!binEntry) {
      throw new Error('Keine .bin- oder .bin.enc-Firmwaredatei im ZIP-Archiv gefunden.');
    }

    const payload = await binEntry.async('uint8array');
    if (payload.length < 256) {
      throw new Error('Die enthaltene Firmware-Datei ist zu klein (< 256 Bytes).');
    }

    const targetRaw =
      (typeof infoJson?.target === 'string' && infoJson.target) ||
      (typeof infoJson?.type === 'string' && infoJson.type) ||
      binEntry.name;
    const targetMcu = inferTargetMcu(targetRaw);
    const encrypted =
      binEntry.name.toLowerCase().endsWith('.enc') || Boolean(infoJson?.encrypted);

    const scooterHint =
      (typeof infoJson?.scooter === 'string' && infoJson.scooter) ||
      (typeof infoJson?.model === 'string' && infoJson.model) ||
      null;
    const versionLabel =
      (typeof infoJson?.version === 'string' && infoJson.version) ||
      (typeof infoJson?.drv === 'string' && infoJson.drv) ||
      null;

    const crc32 = computeCrc32(payload);
    const sha256Short = await computeSha256Short(payload);
    const aligned = payload.length % 8 === 0;
    const stm32Ok = !encrypted ? checkStm32VectorTable(payload) : false;

    if (!aligned) {
      warnings.push('Dateigröße ist kein Vielfaches von 8 Bytes (IAP-Ausrichtung prüfen).');
    }
    if (!encrypted && !stm32Ok) {
      warnings.push('Kein typischer unverschlüsselter STM32-Vektorheader erkannt.');
    }

    return {
      fileName: file.name,
      fileType: 'zip',
      targetMcu,
      scooterHint,
      versionLabel,
      encrypted,
      sizeBytes: payload.length,
      crc32Hex: crc32.toString(16).padStart(8, '0').toUpperCase(),
      sha256Short,
      isEightByteAligned: aligned,
      stm32VectorLooksValid: stm32Ok,
      payload,
      infoJsonRaw: infoJson,
      binaryEntryName: binEntry.name,
      warnings,
    };
  }

  if (lowerName.endsWith('.bin') || lowerName.endsWith('.bin.enc')) {
    const payload = new Uint8Array(buffer);
    if (payload.length < 256) {
      throw new Error('Die Firmware-Datei ist zu klein (< 256 Bytes).');
    }

    const encrypted = lowerName.endsWith('.enc');
    const crc32 = computeCrc32(payload);
    const sha256Short = await computeSha256Short(payload);
    const aligned = payload.length % 8 === 0;
    const stm32Ok = !encrypted ? checkStm32VectorTable(payload) : false;

    if (!aligned) {
      warnings.push('Dateigröße ist kein Vielfaches von 8 Bytes (IAP-Ausrichtung prüfen).');
    }
    if (!encrypted && !stm32Ok) {
      warnings.push('Kein typischer unverschlüsselter STM32-Vektorheader erkannt.');
    }

    return {
      fileName: file.name,
      fileType: 'bin',
      targetMcu: fallbackTarget,
      scooterHint: null,
      versionLabel: null,
      encrypted,
      sizeBytes: payload.length,
      crc32Hex: crc32.toString(16).padStart(8, '0').toUpperCase(),
      sha256Short,
      isEightByteAligned: aligned,
      stm32VectorLooksValid: stm32Ok,
      payload,
      infoJsonRaw: null,
      binaryEntryName: file.name,
      warnings,
    };
  }

  throw new Error('Nur .zip- (CFW-Paket) oder .bin-Firmwaredateien werden unterstützt.');
}

export function crc32Number(data: Uint8Array): number {
  return computeCrc32(data);
}
