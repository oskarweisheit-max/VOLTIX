export type ScooterVendor = 'xiaomi' | 'ninebot' | 'unknown';

export type ScanFilterVendor = 'all' | 'xiaomi' | 'ninebot';

export interface ScooterCapabilities {
  supportsTailLightAlwaysOn: boolean;
  supportsAmbientLight: boolean;
  supportsDisplayBrightness: boolean;
  supportsUnitSwitchOnDevice: boolean;
  supportsBmsTelemetry: boolean;
  supportsControllerTemp: boolean;
  supportsBatteryTemp: boolean;
  supportsOdometer: boolean;
  supportsErrorCodes: boolean;
  requiresManufacturerCryptoAuth: 'possible' | 'likely' | 'unknown';
  officialUpdateChannel: string;
  officialUpdateUrl: string;
}

export interface ScooterDeviceProfile {
  vendor: ScooterVendor;
  brandLabel: string;
  protocolFamily: 'xiaomi_m365' | 'ninebot_nb' | 'generic_gatt';
  frameHeader: readonly [number, number] | null;
  uartServiceUuid: string;
  uartTxUuid: string;
  uartRxUuid: string;
  knownModels: string[];
  capabilities: ScooterCapabilities;
}

export const XIAOMI_PROFILE: ScooterDeviceProfile = {
  vendor: 'xiaomi',
  brandLabel: 'Xiaomi',
  protocolFamily: 'xiaomi_m365',
  frameHeader: [0x55, 0xaa],
  uartServiceUuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  uartTxUuid: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
  uartRxUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',
  knownModels: [
    'M365 / M365 Pro',
    'Mi Electric Scooter 1S',
    'Mi Electric Scooter Essential',
    'Mi Electric Scooter Pro 2',
    'Mi Electric Scooter 3',
    'Xiaomi Electric Scooter 4 / 4 Pro',
  ],
  capabilities: {
    supportsTailLightAlwaysOn: true,
    supportsAmbientLight: false,
    supportsDisplayBrightness: false,
    supportsUnitSwitchOnDevice: false,
    supportsBmsTelemetry: true,
    supportsControllerTemp: true,
    supportsBatteryTemp: true,
    supportsOdometer: true,
    supportsErrorCodes: true,
    requiresManufacturerCryptoAuth: 'possible',
    officialUpdateChannel: 'Xiaomi Home App',
    officialUpdateUrl: 'https://www.mi.com/global/support/',
  },
};

export const NINEBOT_PROFILE: ScooterDeviceProfile = {
  vendor: 'ninebot',
  brandLabel: 'Ninebot / Segway',
  protocolFamily: 'ninebot_nb',
  frameHeader: [0x5a, 0xa5],
  uartServiceUuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  uartTxUuid: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
  uartRxUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',
  knownModels: [
    'Ninebot MAX G30 / G30D / G30LD',
    'Ninebot MAX G2 / G2D',
    'Ninebot ES1 / ES2 / ES4',
    'Ninebot E22 / E25 / E45',
    'Ninebot F2 / F2 Pro / F40',
    'Ninebot D18 / D28 / D38',
  ],
  capabilities: {
    supportsTailLightAlwaysOn: true,
    supportsAmbientLight: true,
    supportsDisplayBrightness: false,
    supportsUnitSwitchOnDevice: true,
    supportsBmsTelemetry: true,
    supportsControllerTemp: true,
    supportsBatteryTemp: true,
    supportsOdometer: true,
    supportsErrorCodes: true,
    requiresManufacturerCryptoAuth: 'likely',
    officialUpdateChannel: 'Segway-Ninebot App',
    officialUpdateUrl: 'https://www.segway.com/support/',
  },
};

export const UNKNOWN_PROFILE: ScooterDeviceProfile = {
  vendor: 'unknown',
  brandLabel: 'Unbekanntes BLE-Gerät',
  protocolFamily: 'generic_gatt',
  frameHeader: null,
  uartServiceUuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  uartTxUuid: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
  uartRxUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',
  knownModels: [],
  capabilities: {
    supportsTailLightAlwaysOn: false,
    supportsAmbientLight: false,
    supportsDisplayBrightness: false,
    supportsUnitSwitchOnDevice: false,
    supportsBmsTelemetry: false,
    supportsControllerTemp: false,
    supportsBatteryTemp: false,
    supportsOdometer: false,
    supportsErrorCodes: false,
    requiresManufacturerCryptoAuth: 'unknown',
    officialUpdateChannel: 'Offizielle Hersteller-App',
    officialUpdateUrl: '',
  },
};

export function detectScooterProfile(
  deviceName?: string | null,
  manufacturerName?: string | null
): ScooterDeviceProfile {
  const combined = `${deviceName ?? ''} ${manufacturerName ?? ''}`.toLowerCase();

  if (
    combined.includes('miscooter') ||
    combined.includes('xiaomi') ||
    combined.includes('mi electric') ||
    combined.includes('mijia') ||
    /^mi\s/.test(combined.trim()) ||
    combined.includes('m365')
  ) {
    return XIAOMI_PROFILE;
  }

  if (
    combined.includes('ninebot') ||
    combined.includes('segway') ||
    /^nb/.test(combined.trim()) ||
    combined.includes('g30') ||
    combined.includes('g2') ||
    combined.includes('f40') ||
    combined.includes('f2') ||
    combined.includes('es1') ||
    combined.includes('es2') ||
    combined.includes('es4') ||
    combined.includes('e22') ||
    combined.includes('e25') ||
    combined.includes('e45') ||
    combined.includes('d18') ||
    combined.includes('d28') ||
    combined.includes('d38')
  ) {
    return NINEBOT_PROFILE;
  }

  return UNKNOWN_PROFILE;
}

export function getProfileByVendor(vendor: ScooterVendor): ScooterDeviceProfile {
  if (vendor === 'xiaomi') return XIAOMI_PROFILE;
  if (vendor === 'ninebot') return NINEBOT_PROFILE;
  return UNKNOWN_PROFILE;
}

/**
 * Officially documented Xiaomi / Ninebot numeric error codes.
 * Shown only when reported by physical scooter hardware.
 */
export const ERROR_CODE_CATALOG: Record<number, { de: string; en: string; severity: 'warning' | 'error' }> = {
  10: {
    de: 'Kommunikation zwischen Dashboard und Controller gestört',
    en: 'Dashboard to controller communication error',
    severity: 'error',
  },
  11: { de: 'Motorphase A Stromsensorfehler', en: 'Motor phase A current sensor fault', severity: 'error' },
  12: { de: 'Motorphase B Stromsensorfehler', en: 'Motor phase B current sensor fault', severity: 'error' },
  13: { de: 'Motorphase C Stromsensorfehler', en: 'Motor phase C current sensor fault', severity: 'error' },
  14: { de: 'Gashebel-Sensorfehler', en: 'Throttle Hall sensor fault', severity: 'error' },
  15: { de: 'Bremshebel-Sensorfehler', en: 'Brake Hall sensor fault', severity: 'error' },
  18: { de: 'Motor-Hallsensorfehler', en: 'Motor Hall sensor fault', severity: 'error' },
  21: { de: 'BMS-Kommunikation fehlgeschlagen', en: 'BMS communication failed', severity: 'error' },
  22: { de: 'BMS-Passwortfehler', en: 'BMS password error', severity: 'warning' },
  23: { de: 'BMS-Seriennummer ungültig', en: 'BMS default serial number error', severity: 'warning' },
  24: { de: 'Systemspannung außerhalb des Normbereichs', en: 'Abnormal system voltage', severity: 'error' },
  26: { de: 'Flash-Speicherfehler am Controller', en: 'Controller flash memory fault', severity: 'error' },
  27: { de: 'Controller-Passwortfehler', en: 'Controller password error', severity: 'warning' },
  28: { de: 'MOSFET-High-Side-Ansteuerungsfehler', en: 'MOSFET high-side driver fault', severity: 'error' },
  29: { de: 'MOSFET-Low-Side-Ansteuerungsfehler', en: 'MOSFET low-side driver fault', severity: 'error' },
  31: { de: 'Controller-Programmsprungfehler', en: 'Controller program jump error', severity: 'error' },
  35: { de: 'Standard-Seriennummer nicht konfiguriert', en: 'Default serial number not configured', severity: 'warning' },
  39: { de: 'Batterietemperatursensor fehlerhaft', en: 'Battery temperature sensor abnormal', severity: 'error' },
  40: { de: 'Controller-Temperatursensor fehlerhaft', en: 'Controller temperature sensor abnormal', severity: 'error' },
  41: { de: 'Batterietemperatur außerhalb des Bereichs', en: 'Battery temperature out of range', severity: 'warning' },
  42: { de: 'Externe BMS-Kommunikation gestört', en: 'External BMS communication error', severity: 'warning' },
  48: { de: 'Batterie-Ladesensorfehler', en: 'Battery charging sensor abnormal', severity: 'warning' },
  50: { de: 'Überspannungsschutz ausgelöst', en: 'Overvoltage protection triggered', severity: 'error' },
  51: { de: 'Unterspannungsschutz ausgelöst', en: 'Undervoltage protection triggered', severity: 'error' },
};
