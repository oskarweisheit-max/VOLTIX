import { ScanFilterVendor, ScooterVendor } from '../ble/profiles';

export type AppTab = 'home' | 'connect' | 'customize' | 'firmware' | 'diagnostics' | 'settings';
export type DiagnosticsSubTab = 'live' | 'history' | 'tests';
export type ThemeMode = 'dark' | 'light' | 'system';
export type Language = 'de' | 'en';
export type DistanceUnit = 'km' | 'mi';
export type TempUnit = 'C' | 'F';

export type DashboardWidgetId =
  | 'batteryPercent'
  | 'batteryTemp'
  | 'controllerTemp'
  | 'voltage'
  | 'firmware'
  | 'odometer';

export interface SavedScooter {
  id: string;
  bleDeviceId: string;
  name: string;
  customLabel: string;
  vendor: ScooterVendor;
  modelNumber: string | null;
  serialNumber: string | null;
  lastConnectedAt: string;
  lastFirmware: string | null;
}

export interface ScooterConfigProfile {
  id: string;
  name: string;
  vendor: ScooterVendor | 'all';
  distanceUnit: DistanceUnit;
  tempUnit: TempUnit;
  tailLightAlwaysOn: boolean;
  ambientLightEnabled: boolean;
  zeroStartEnabled: boolean;
  motorStartSpeedKmh: number;
  visibleWidgets: DashboardWidgetId[];
  createdAt: string;
}

export interface DiagnosticSnapshot {
  id: string;
  timestamp: string;
  deviceName: string;
  vendor: ScooterVendor;
  batteryPercent: number | null;
  batteryTempC: number | null;
  controllerTempC: number | null;
  voltageV: number | null;
  odometerKm: number | null;
  escVersion: string | null;
  bleVersion: string | null;
  bmsVersion: string | null;
  errorCodes: number[];
  note: string;
}

export interface FirmwareHistoryEntry {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  vendor: ScooterVendor;
  escVersion: string | null;
  bleVersion: string | null;
  bmsVersion: string | null;
  source?: 'read' | 'flashed';
  packageName?: string;
}

export interface SavedFirmwarePackageMeta {
  id: string;
  fileName: string;
  targetMcu: 'ESC' | 'BLE' | 'BMS';
  sizeBytes: number;
  crc32Hex: string;
  sha256Short: string;
  scooterHint: string | null;
  versionLabel: string | null;
  encrypted: boolean;
  addedAt: string;
}

export interface NotificationSettings {
  disconnectAlert: boolean;
  highTempAlert: boolean;
  lowBatteryAlert: boolean;
  browserNotificationsGranted: boolean;
}

export interface BluetoothSettings {
  defaultScanVendor: ScanFilterVendor;
  pollingIntervalSeconds: 0 | 5 | 10;
  autoSaveDiagnosticsOnRead: boolean;
}

export interface AppSettings {
  theme: ThemeMode;
  language: Language;
  distanceUnit: DistanceUnit;
  tempUnit: TempUnit;
  dashboardOrder: DashboardWidgetId[];
  visibleWidgets: DashboardWidgetId[];
  activeProfileId: string | null;
  notifications: NotificationSettings;
  bluetooth: BluetoothSettings;
}

export interface PersistedAppData {
  settings: AppSettings;
  savedScooters: SavedScooter[];
  profiles: ScooterConfigProfile[];
  diagnosticHistory: DiagnosticSnapshot[];
  firmwareHistory: FirmwareHistoryEntry[];
  customFirmwarePackages: SavedFirmwarePackageMeta[];
}
