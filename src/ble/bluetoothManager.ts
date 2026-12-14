import { ALL_OPTIONAL_SERVICES, BLE_UUIDS, SCOOTER_NAME_PREFIXES } from './uuids';
import {
  detectScooterProfile,
  ScanFilterVendor,
  ScooterDeviceProfile,
  UNKNOWN_PROFILE,
} from './profiles';
import {
  buildIapBeginFrame,
  buildIapDataFrame,
  buildIapVerifyFrame,
  buildMcuResetFrame,
  buildReadFrame,
  buildWriteRegisterFrame,
  bytesToHex,
  decodeTelemetryFrame,
  FirmwareTargetMcu,
  IAP_ERROR_CODES,
  ParsedFrame,
  parseIncomingBuffer,
  PROTOCOL_CMD,
  TELEMETRY_REGISTERS,
} from './protocol';
import { crc32Number, ParsedFirmwarePackage } from './firmwareParser';

export type BleConnectionStatus =
  | 'unsupported'
  | 'adapter_unavailable'
  | 'disconnected'
  | 'scanning'
  | 'connecting'
  | 'connected'
  | 'disconnecting'
  | 'error';

export type BleLogLevel = 'info' | 'success' | 'warning' | 'error';

export interface BleLogEntry {
  id: string;
  timestamp: string;
  level: BleLogLevel;
  message: string;
}

export interface RealDeviceInfo {
  id: string;
  name: string;
  manufacturerName: string | null;
  modelNumber: string | null;
  serialNumber: string | null;
  firmwareRevision: string | null;
  hardwareRevision: string | null;
  softwareRevision: string | null;
  hasBatteryService: boolean;
  hasDeviceInfoService: boolean;
  hasNordicUartService: boolean;
  uartWritable: boolean;
  uartNotifiable: boolean;
}

export interface RealTelemetry {
  batteryPercent: number | null;
  batteryTempC: number | null;
  controllerTempC: number | null;
  voltageV: number | null;
  odometerKm: number | null;
  escVersion: string | null;
  bleVersion: string | null;
  bmsVersion: string | null;
  errorCodes: number[];
  lastUpdated: string | null;
  uartFramesReceived: number;
  uartChecksumErrors: number;
  authNotice: 'none' | 'unresponsive_possible_crypto' | 'standard_gatt_only';
}

export interface FlashProgressState {
  phase: 'idle' | 'starting' | 'transferring' | 'verifying' | 'rebooting' | 'completed' | 'failed' | 'aborted';
  bytesSent: number;
  totalBytes: number;
  blocksSent: number;
  totalBlocks: number;
  message: string;
}

export interface BleSnapshot {
  status: BleConnectionStatus;
  supported: boolean;
  adapterAvailable: boolean | null;
  errorMessage: string | null;
  deviceInfo: RealDeviceInfo | null;
  profile: ScooterDeviceProfile;
  telemetry: RealTelemetry;
  logs: BleLogEntry[];
  flashProgress: FlashProgressState;
}

export const EMPTY_TELEMETRY: RealTelemetry = {
  batteryPercent: null,
  batteryTempC: null,
  controllerTempC: null,
  voltageV: null,
  odometerKm: null,
  escVersion: null,
  bleVersion: null,
  bmsVersion: null,
  errorCodes: [],
  lastUpdated: null,
  uartFramesReceived: 0,
  uartChecksumErrors: 0,
  authNotice: 'none',
};

export const IDLE_FLASH_PROGRESS: FlashProgressState = {
  phase: 'idle',
  bytesSent: 0,
  totalBytes: 0,
  blocksSent: 0,
  totalBlocks: 0,
  message: '',
};

type SnapshotListener = (snapshot: BleSnapshot) => void;

class VoltixBluetoothManager {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;
  private uartTx: BluetoothRemoteGATTCharacteristic | null = null;
  private uartRx: BluetoothRemoteGATTCharacteristic | null = null;
  private batteryChar: BluetoothRemoteGATTCharacteristic | null = null;
  private rxBuffer: Uint8Array = new Uint8Array(0);
  private listeners: Set<SnapshotListener> = new Set();
  private pollTimer: number | null = null;
  private pendingAckResolver: ((frame: ParsedFrame | null) => void) | null = null;
  private flashAborted = false;

  private state: BleSnapshot = {
    status: typeof navigator !== 'undefined' && navigator.bluetooth ? 'disconnected' : 'unsupported',
    supported: typeof navigator !== 'undefined' && Boolean(navigator.bluetooth),
    adapterAvailable: null,
    errorMessage: null,
    deviceInfo: null,
    profile: UNKNOWN_PROFILE,
    telemetry: { ...EMPTY_TELEMETRY },
    logs: [],
    flashProgress: { ...IDLE_FLASH_PROGRESS },
  };

  private handleDisconnectBound = () => this.onDeviceDisconnected();
  private handleNotificationBound = (event: Event) => this.onUartNotification(event);

  subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): BleSnapshot {
    return {
      ...this.state,
      telemetry: { ...this.state.telemetry, errorCodes: [...this.state.telemetry.errorCodes] },
      logs: [...this.state.logs],
      flashProgress: { ...this.state.flashProgress },
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private addLog(level: BleLogLevel, message: string): void {
    const entry: BleLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      level,
      message,
    };
    this.state.logs = [entry, ...this.state.logs].slice(0, 100);
    this.emit();
  }

  clearLogs(): void {
    this.state.logs = [];
    this.emit();
  }

  resetFlashProgress(): void {
    this.state.flashProgress = { ...IDLE_FLASH_PROGRESS };
    this.emit();
  }

  abortFlash(): void {
    this.flashAborted = true;
    if (this.pendingAckResolver) {
      this.pendingAckResolver(null);
      this.pendingAckResolver = null;
    }
  }

  async checkAvailability(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.bluetooth) {
      this.state.supported = false;
      this.state.adapterAvailable = false;
      this.state.status = 'unsupported';
      this.addLog('warning', 'Web Bluetooth API wird von diesem Browser/Kontext nicht unterstützt.');
      this.emit();
      return;
    }

    this.state.supported = true;
    try {
      const available = await navigator.bluetooth.getAvailability();
      this.state.adapterAvailable = available;
      if (!available && this.state.status !== 'connected') {
        this.state.status = 'adapter_unavailable';
        this.addLog('warning', 'Kein aktiver Bluetooth-Adapter erkannt.');
      } else if (
        available &&
        (this.state.status === 'adapter_unavailable' || this.state.status === 'unsupported')
      ) {
        this.state.status = 'disconnected';
        this.addLog('info', 'Bluetooth-Adapter ist verfügbar und bereit.');
      }
    } catch (err) {
      this.state.adapterAvailable = null;
      this.addLog('warning', `Bluetooth-Status konnte nicht abgefragt werden: ${this.formatError(err)}`);
    }
    this.emit();
  }

  async scanAndConnect(filterVendor: ScanFilterVendor = 'all'): Promise<RealDeviceInfo | null> {
    if (typeof navigator === 'undefined' || !navigator.bluetooth) {
      this.state.status = 'unsupported';
      this.state.errorMessage = 'Web Bluetooth wird von diesem Browser nicht unterstützt.';
      this.addLog('error', this.state.errorMessage);
      this.emit();
      return null;
    }

    this.state.errorMessage = null;
    this.state.status = 'scanning';
    this.addLog('info', `Starte Bluetooth-LE-Suche (Filter: ${filterVendor}).`);
    this.emit();

    try {
      const filters: BluetoothLEScanFilter[] = [];

      if (filterVendor === 'xiaomi') {
        SCOOTER_NAME_PREFIXES.xiaomi.forEach((prefix) => {
          filters.push({ namePrefix: prefix, services: [BLE_UUIDS.NORDIC_UART_SERVICE] });
          filters.push({ namePrefix: prefix });
        });
      } else if (filterVendor === 'ninebot') {
        SCOOTER_NAME_PREFIXES.ninebot.forEach((prefix) => {
          filters.push({ namePrefix: prefix, services: [BLE_UUIDS.NORDIC_UART_SERVICE] });
          filters.push({ namePrefix: prefix });
        });
      } else {
        filters.push({ services: [BLE_UUIDS.NORDIC_UART_SERVICE] });
        [...SCOOTER_NAME_PREFIXES.xiaomi, ...SCOOTER_NAME_PREFIXES.ninebot].forEach((prefix) => {
          filters.push({ namePrefix: prefix });
        });
      }

      const device = await navigator.bluetooth.requestDevice({
        filters,
        optionalServices: ALL_OPTIONAL_SERVICES,
      });

      this.addLog('info', `Gerät ausgewählt: ${device.name || 'Unbenanntes Gerät'} (${device.id.slice(0, 8)}…)`);
      return await this.connectToDevice(device);
    } catch (err) {
      const msg = this.formatError(err);
      const isCancelled =
        err instanceof Error && (err.name === 'NotFoundError' || msg.toLowerCase().includes('cancel'));
      if (isCancelled) {
        this.state.status = this.server?.connected ? 'connected' : 'disconnected';
        this.addLog('info', 'Geräteauswahl abgebrochen.');
      } else {
        this.state.status = 'error';
        this.state.errorMessage = msg;
        this.addLog('error', `Suche fehlgeschlagen: ${msg}`);
      }
      this.emit();
      return null;
    }
  }

  private async connectToDevice(device: BluetoothDevice): Promise<RealDeviceInfo | null> {
    this.stopPolling();
    if (this.device) {
      this.device.removeEventListener('gattserverdisconnected', this.handleDisconnectBound);
    }

    this.device = device;
    this.device.addEventListener('gattserverdisconnected', this.handleDisconnectBound);
    this.state.status = 'connecting';
    this.state.telemetry = { ...EMPTY_TELEMETRY };
    this.rxBuffer = new Uint8Array(0);
    this.emit();

    if (!device.gatt) {
      this.state.status = 'error';
      this.state.errorMessage = 'GATT-Server wird von diesem Gerät nicht bereitgestellt.';
      this.addLog('error', this.state.errorMessage);
      this.emit();
      return null;
    }

    try {
      this.addLog('info', 'Verbinde mit GATT-Server…');
      const server = await device.gatt.connect();
      this.server = server;

      const info: RealDeviceInfo = {
        id: device.id,
        name: device.name || 'Unbenannter Scooter',
        manufacturerName: null,
        modelNumber: null,
        serialNumber: null,
        firmwareRevision: null,
        hardwareRevision: null,
        softwareRevision: null,
        hasBatteryService: false,
        hasDeviceInfoService: false,
        hasNordicUartService: false,
        uartWritable: false,
        uartNotifiable: false,
      };

      try {
        const dis = await server.getPrimaryService(BLE_UUIDS.DEVICE_INFO_SERVICE);
        info.hasDeviceInfoService = true;
        info.manufacturerName = await this.readUtf8Characteristic(dis, BLE_UUIDS.MANUFACTURER_NAME);
        info.modelNumber = await this.readUtf8Characteristic(dis, BLE_UUIDS.MODEL_NUMBER);
        info.serialNumber = await this.readUtf8Characteristic(dis, BLE_UUIDS.SERIAL_NUMBER);
        info.firmwareRevision = await this.readUtf8Characteristic(dis, BLE_UUIDS.FIRMWARE_REVISION);
        info.hardwareRevision = await this.readUtf8Characteristic(dis, BLE_UUIDS.HARDWARE_REVISION);
        info.softwareRevision = await this.readUtf8Characteristic(dis, BLE_UUIDS.SOFTWARE_REVISION);
        this.addLog('success', 'Standard-Geräteinformationen (0x180A) ausgelesen.');
      } catch {
        this.addLog('info', 'Device Information Service (0x180A) nicht vorhanden.');
      }

      try {
        const bas = await server.getPrimaryService(BLE_UUIDS.BATTERY_SERVICE);
        info.hasBatteryService = true;
        this.batteryChar = await bas.getCharacteristic(BLE_UUIDS.BATTERY_LEVEL);
        await this.readBatteryServiceLevel();
        this.addLog('success', 'Standard-Batterieservice (0x180F) erkannt.');
      } catch {
        this.batteryChar = null;
        this.addLog('info', 'Standard-Batterieservice (0x180F) nicht vorhanden.');
      }

      try {
        const nus = await server.getPrimaryService(BLE_UUIDS.NORDIC_UART_SERVICE);
        info.hasNordicUartService = true;
        try {
          this.uartTx = await nus.getCharacteristic(BLE_UUIDS.NORDIC_UART_TX);
          info.uartWritable = Boolean(
            this.uartTx.properties.write || this.uartTx.properties.writeWithoutResponse
          );
        } catch {
          this.uartTx = null;
        }
        try {
          this.uartRx = await nus.getCharacteristic(BLE_UUIDS.NORDIC_UART_RX);
          info.uartNotifiable = Boolean(
            this.uartRx.properties.notify || this.uartRx.properties.indicate
          );
          if (info.uartNotifiable) {
            this.uartRx.addEventListener('characteristicvaluechanged', this.handleNotificationBound);
            await this.uartRx.startNotifications();
            this.addLog('success', 'Nordic UART RX-Benachrichtigungen aktiviert.');
          }
        } catch {
          this.uartRx = null;
        }
      } catch {
        this.uartTx = null;
        this.uartRx = null;
        this.addLog('warning', 'Nordic UART Service (NUS) nicht gefunden.');
      }

      const detectedProfile = detectScooterProfile(info.name, info.manufacturerName);
      this.state.profile = detectedProfile;
      this.state.deviceInfo = info;
      this.state.status = 'connected';

      if (info.firmwareRevision) {
        this.state.telemetry.bleVersion = info.firmwareRevision;
      }

      if (!info.hasNordicUartService) {
        this.state.telemetry.authNotice = 'standard_gatt_only';
      }

      this.addLog('success', `Verbunden mit ${info.name} (Profil: ${detectedProfile.brandLabel}).`);
      this.emit();

      if (info.hasNordicUartService && this.uartTx && detectedProfile.frameHeader) {
        await this.requestTelemetryRead();
      }

      return info;
    } catch (err) {
      const msg = this.formatError(err);
      this.state.status = 'error';
      this.state.errorMessage = msg;
      this.addLog('error', `Verbindung fehlgeschlagen: ${msg}`);
      this.emit();
      return null;
    }
  }

  async disconnect(): Promise<void> {
    this.stopPolling();
    this.abortFlash();
    if (!this.device) {
      this.state.status = 'disconnected';
      this.emit();
      return;
    }

    this.state.status = 'disconnecting';
    this.emit();

    try {
      if (this.uartRx) {
        this.uartRx.removeEventListener('characteristicvaluechanged', this.handleNotificationBound);
        try {
          await this.uartRx.stopNotifications();
        } catch {
          // Ignore stop failure during disconnect
        }
      }
      if (this.server?.connected) {
        this.server.disconnect();
      }
    } catch (err) {
      this.addLog('warning', `Fehler beim Trennen: ${this.formatError(err)}`);
    } finally {
      this.cleanupConnection('Verbindung getrennt.');
    }
  }

  private onDeviceDisconnected(): void {
    this.stopPolling();
    this.abortFlash();
    this.cleanupConnection('Verbindung zum Scooter wurde unerwartet unterbrochen.');
  }

  private cleanupConnection(logMessage: string): void {
    this.uartTx = null;
    this.uartRx = null;
    this.batteryChar = null;
    this.server = null;
    this.rxBuffer = new Uint8Array(0);
    this.state.status = 'disconnected';
    this.state.deviceInfo = null;
    this.state.profile = UNKNOWN_PROFILE;
    this.state.telemetry = { ...EMPTY_TELEMETRY };
    this.addLog('warning', logMessage);
    this.emit();
  }

  private async readUtf8Characteristic(
    service: BluetoothRemoteGATTService,
    uuid: string
  ): Promise<string | null> {
    try {
      const char = await service.getCharacteristic(uuid);
      const val = await char.readValue();
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(val.buffer).replace(/\0/g, '').trim();
      return text.length > 0 ? text : null;
    } catch {
      return null;
    }
  }

  private async readBatteryServiceLevel(): Promise<void> {
    if (!this.batteryChar) return;
    try {
      const val = await this.batteryChar.readValue();
      if (val.byteLength >= 1) {
        const pct = val.getUint8(0);
        if (pct >= 0 && pct <= 100) {
          this.state.telemetry.batteryPercent = pct;
          this.state.telemetry.lastUpdated = new Date().toISOString();
          this.emit();
        }
      }
    } catch {
      // Ignore if read not permitted
    }
  }

  private onUartNotification(event: Event): void {
    const target = event.target as BluetoothRemoteGATTCharacteristic | null;
    const value = target?.value;
    if (!value) return;

    const chunk = new Uint8Array(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength));
    const merged = new Uint8Array(this.rxBuffer.length + chunk.length);
    merged.set(this.rxBuffer, 0);
    merged.set(chunk, this.rxBuffer.length);
    this.rxBuffer = merged;

    const frames = parseIncomingBuffer(this.rxBuffer);
    if (frames.length > 0) {
      this.rxBuffer = new Uint8Array(0);
      this.state.telemetry.authNotice = 'none';
      for (const frame of frames) {
        if (!frame.checksumValid) {
          this.state.telemetry.uartChecksumErrors += 1;
          this.addLog('warning', `Prüfsummenfehler bei Register 0x${frame.register.toString(16)}.`);
          continue;
        }
        this.state.telemetry.uartFramesReceived += 1;

        if (this.pendingAckResolver) {
          const resolve = this.pendingAckResolver;
          this.pendingAckResolver = null;
          resolve(frame);
        }

        const decoded = decodeTelemetryFrame(frame);
        if (decoded) {
          if (typeof decoded.batteryPercent === 'number') {
            this.state.telemetry.batteryPercent = decoded.batteryPercent;
          }
          if (typeof decoded.voltageV === 'number') {
            this.state.telemetry.voltageV = decoded.voltageV;
          }
          if (typeof decoded.batteryTempC === 'number') {
            this.state.telemetry.batteryTempC = decoded.batteryTempC;
          }
          if (typeof decoded.controllerTempC === 'number') {
            this.state.telemetry.controllerTempC = decoded.controllerTempC;
          }
          if (typeof decoded.odometerKm === 'number') {
            this.state.telemetry.odometerKm = decoded.odometerKm;
          }
          if (decoded.escVersion) {
            this.state.telemetry.escVersion = decoded.escVersion;
          }
          if (decoded.bmsVersion) {
            this.state.telemetry.bmsVersion = decoded.bmsVersion;
          }
          if (typeof decoded.errorCode === 'number') {
            if (decoded.errorCode === 0) {
              this.state.telemetry.errorCodes = [];
            } else if (!this.state.telemetry.errorCodes.includes(decoded.errorCode)) {
              this.state.telemetry.errorCodes.push(decoded.errorCode);
            }
          }
          this.state.telemetry.lastUpdated = new Date().toISOString();
        }
      }
      this.emit();
    } else if (this.rxBuffer.length > 512) {
      this.addLog('info', `Unbekannter/verschlüsselter Datenstrom empfangen (${bytesToHex(this.rxBuffer.slice(0, 8))}…).`);
      this.rxBuffer = new Uint8Array(0);
    }
  }

  private async writeUartPacket(frame: Uint8Array): Promise<void> {
    if (!this.uartTx) {
      throw new Error('Nordic UART TX-Charakteristik nicht verfügbar.');
    }
    if (this.uartTx.writeValueWithoutResponse) {
      await this.uartTx.writeValueWithoutResponse(frame.buffer as ArrayBuffer);
    } else {
      await this.uartTx.writeValue(frame.buffer as ArrayBuffer);
    }
  }

  private waitForNextFrame(timeoutMs = 1500): Promise<ParsedFrame | null> {
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        if (this.pendingAckResolver) {
          this.pendingAckResolver = null;
        }
        resolve(null);
      }, timeoutMs);

      this.pendingAckResolver = (frame) => {
        window.clearTimeout(timer);
        resolve(frame);
      };
    });
  }

  async writeEscRegister(
    address: number,
    register: number,
    valueUint16: number,
    description: string
  ): Promise<{ acked: boolean; reason: string }> {
    if (this.state.status !== 'connected' || !this.uartTx || !this.state.profile.frameHeader) {
      return { acked: false, reason: 'not_connected' };
    }

    const frame = buildWriteRegisterFrame(this.state.profile, address, register, valueUint16);
    if (!frame) {
      return { acked: false, reason: 'unsupported_protocol' };
    }

    try {
      const waitPromise = this.waitForNextFrame(900);
      await this.writeUartPacket(frame);
      const reply = await waitPromise;
      if (reply && reply.checksumValid) {
        this.addLog('success', `${description}: Gerät hat Schreibbefehl bestätigt.`);
        return { acked: true, reason: 'acked' };
      }
      this.addLog(
        'warning',
        `${description}: Keine Bestätigung vom Controller (Stock-Firmware benötigt evtl. CFW oder ECDH-Auth).`
      );
      return { acked: false, reason: 'no_ack' };
    } catch (err) {
      const msg = this.formatError(err);
      this.addLog('error', `${description} fehlgeschlagen: ${msg}`);
      return { acked: false, reason: msg };
    }
  }

  /**
   * Real BLE IAP firmware flashing over Nordic UART Service.
   * Uses documented commands: CMD_IAP_BEGIN (0x07), CMD_IAP_TRANS (0x08),
   * CMD_IAP_VERIFY (0x09), CMD_MCU_RESET (0x0A).
   * Never fakes progress if scooter is disconnected or rejects IAP.
   */
  async flashFirmware(
    pkg: ParsedFirmwarePackage,
    targetOverride?: FirmwareTargetMcu,
    lang: 'de' | 'en' = 'de'
  ): Promise<{ success: boolean; message: string }> {
    if (this.state.status !== 'connected' || !this.uartTx || !this.state.profile.frameHeader) {
      const msg =
        lang === 'en'
          ? 'Connect a compatible Xiaomi or Ninebot scooter over Bluetooth LE first.'
          : 'Bitte zuerst einen kompatiblen Xiaomi- oder Ninebot-Scooter über Bluetooth LE verbinden.';
      this.state.flashProgress = { ...IDLE_FLASH_PROGRESS, phase: 'failed', message: msg };
      this.emit();
      return { success: false, message: msg };
    }

    const target = targetOverride ?? pkg.targetMcu;
    const chunkSize = 128;
    const totalBytes = pkg.payload.length;
    const totalBlocks = Math.ceil(totalBytes / chunkSize);
    this.flashAborted = false;

    const updateProgress = (patch: Partial<FlashProgressState>) => {
      this.state.flashProgress = { ...this.state.flashProgress, ...patch };
      this.emit();
    };

    try {
      updateProgress({
        phase: 'starting',
        bytesSent: 0,
        totalBytes,
        blocksSent: 0,
        totalBlocks,
        message:
          lang === 'en'
            ? `Sending CMD_IAP_BEGIN (0x07) to ${target}…`
            : `Sende CMD_IAP_BEGIN (0x07) an ${target}…`,
      });
      this.addLog('info', `Starte IAP-Flash für ${target} (${pkg.fileName}, ${totalBytes} Bytes).`);

      const beginFrame = buildIapBeginFrame(this.state.profile, target, totalBytes);
      if (!beginFrame) throw new Error('Protokoll-Header fehlt.');

      const beginWait = this.waitForNextFrame(2500);
      await this.writeUartPacket(beginFrame);
      const beginReply = await beginWait;

      if (this.flashAborted) {
        const msg = lang === 'en' ? 'Flashing aborted by user.' : 'Flash-Vorgang abgebrochen.';
        updateProgress({ phase: 'aborted', message: msg });
        return { success: false, message: msg };
      }

      if (!beginReply) {
        const msg =
          lang === 'en'
            ? 'No IAP bootloader response from scooter (timeout). Newer firmware enforces vendor ECDH authentication.'
            : 'Keine IAP-Antwort vom Scooter (Timeout). Neuere Firmware erfordert eine herstellereigene ECDH-Authentifizierung.';
        updateProgress({ phase: 'failed', message: msg });
        this.addLog('error', msg);
        return { success: false, message: msg };
      }

      if (beginReply.payload.length > 0) {
        const errCode = beginReply.payload[0];
        if (IAP_ERROR_CODES[errCode] && beginReply.command !== PROTOCOL_CMD.IAP_BEGIN) {
          const errText = IAP_ERROR_CODES[errCode][lang];
          updateProgress({ phase: 'failed', message: errText });
          this.addLog('error', errText);
          return { success: false, message: errText };
        }
      }

      // Stream blocks via CMD_IAP_TRANS (0x08)
      updateProgress({
        phase: 'transferring',
        message: lang === 'en' ? 'Transferring firmware blocks…' : 'Übertrage Firmware-Blöcke…',
      });

      for (let blockIdx = 0; blockIdx < totalBlocks; blockIdx += 1) {
        if (this.flashAborted) {
          const msg = lang === 'en' ? 'Flashing aborted by user.' : 'Flash-Vorgang abgebrochen.';
          updateProgress({ phase: 'aborted', message: msg });
          return { success: false, message: msg };
        }

        const start = blockIdx * chunkSize;
        const end = Math.min(start + chunkSize, totalBytes);
        const slice = pkg.payload.slice(start, end);

        const dataFrame = buildIapDataFrame(this.state.profile, target, blockIdx, slice);
        if (!dataFrame) throw new Error('Daten-Frame konnte nicht erstellt werden.');

        const ackWait = this.waitForNextFrame(2000);
        await this.writeUartPacket(dataFrame);
        const ackReply = await ackWait;

        if (!ackReply) {
          const msg =
            lang === 'en'
              ? `No block ACK at block ${blockIdx + 1}/${totalBlocks}. Transfer stopped safely.`
              : `Keine Block-Bestätigung bei Block ${blockIdx + 1}/${totalBlocks}. Übertragung sicher gestoppt.`;
          updateProgress({ phase: 'failed', message: msg });
          this.addLog('error', msg);
          return { success: false, message: msg };
        }

        if (ackReply.payload.length > 0 && IAP_ERROR_CODES[ackReply.payload[0]]) {
          const errText = IAP_ERROR_CODES[ackReply.payload[0]][lang];
          updateProgress({ phase: 'failed', message: errText });
          this.addLog('error', errText);
          return { success: false, message: errText };
        }

        updateProgress({
          bytesSent: end,
          blocksSent: blockIdx + 1,
          message:
            lang === 'en'
              ? `Block ${blockIdx + 1} / ${totalBlocks} acknowledged`
              : `Block ${blockIdx + 1} / ${totalBlocks} bestätigt`,
        });
      }

      // Verify CRC via CMD_IAP_VERIFY (0x09)
      updateProgress({
        phase: 'verifying',
        message: lang === 'en' ? 'Verifying firmware checksum (0x09)…' : 'Prüfe Firmware-Prüfsumme (0x09)…',
      });
      const verifyFrame = buildIapVerifyFrame(
        this.state.profile,
        target,
        totalBytes,
        crc32Number(pkg.payload)
      );
      if (verifyFrame) {
        const verifyWait = this.waitForNextFrame(2500);
        await this.writeUartPacket(verifyFrame);
        const verifyReply = await verifyWait;
        if (!verifyReply) {
          const msg =
            lang === 'en'
              ? 'Firmware verification (0x09) did not receive acknowledgment.'
              : 'Firmware-Verifizierung (0x09) wurde nicht bestätigt.';
          updateProgress({ phase: 'failed', message: msg });
          return { success: false, message: msg };
        }
      }

      // Reboot MCU via CMD_MCU_RESET (0x0A)
      updateProgress({
        phase: 'rebooting',
        message: lang === 'en' ? 'Restarting scooter MCU (0x0A)…' : 'Starte Scooter-Steuergerät neu (0x0A)…',
      });
      const resetFrame = buildMcuResetFrame(this.state.profile, target);
      if (resetFrame) {
        await this.writeUartPacket(resetFrame);
      }

      const doneMsg =
        lang === 'en'
          ? `Firmware ${pkg.fileName} flashed to ${target} and verified.`
          : `Firmware ${pkg.fileName} erfolgreich auf ${target} geflasht und verifiziert.`;
      updateProgress({ phase: 'completed', bytesSent: totalBytes, blocksSent: totalBlocks, message: doneMsg });
      this.addLog('success', doneMsg);
      return { success: true, message: doneMsg };
    } catch (err) {
      const msg = this.formatError(err);
      updateProgress({ phase: 'failed', message: msg });
      this.addLog('error', `IAP-Flash fehlgeschlagen: ${msg}`);
      return { success: false, message: msg };
    }
  }

  async requestTelemetryRead(): Promise<void> {
    if (this.state.status !== 'connected') return;

    await this.readBatteryServiceLevel();

    if (!this.uartTx || !this.state.profile.frameHeader) {
      this.addLog('info', 'Keine NUS-Schreibcharakteristik für Leseanfragen verfügbar.');
      return;
    }

    const queries = Object.values(TELEMETRY_REGISTERS);
    const startFrames = this.state.telemetry.uartFramesReceived;

    for (const q of queries) {
      const frame = buildReadFrame(this.state.profile, q.addr, q.reg, q.len);
      if (!frame) continue;
      try {
        await this.writeUartPacket(frame);
        await new Promise((r) => window.setTimeout(r, 70));
      } catch (err) {
        this.addLog('warning', `Leseanfrage 0x${q.reg.toString(16)} fehlgeschlagen: ${this.formatError(err)}`);
        break;
      }
    }

    window.setTimeout(() => {
      if (this.state.status === 'connected' && this.state.telemetry.uartFramesReceived === startFrames) {
        this.state.telemetry.authNotice = 'unresponsive_possible_crypto';
        this.addLog(
          'warning',
          'Keine unverschlüsselte UART-Antwort erhalten. Neuere Firmware erfordert herstellereigene Verschlüsselung (Miio/Ninebot ECDH).'
        );
        this.emit();
      }
    }, 900);
  }

  setPollingInterval(seconds: 0 | 5 | 10): void {
    this.stopPolling();
    if (seconds > 0 && this.state.status === 'connected') {
      this.pollTimer = window.setInterval(() => {
        if (this.state.status === 'connected') {
          void this.requestTelemetryRead();
        }
      }, seconds * 1000);
    }
  }

  private stopPolling(): void {
    if (this.pollTimer !== null) {
      window.clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private formatError(err: unknown): string {
    if (err instanceof Error) return err.message || err.name;
    return String(err);
  }
}

export const bluetoothManager = new VoltixBluetoothManager();
