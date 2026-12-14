import { DashboardWidgetId, PersistedAppData } from './types';

const STORAGE_KEY = 'voltix_app_state_v1';

export const DEFAULT_DASHBOARD_ORDER: DashboardWidgetId[] = [
  'batteryPercent',
  'batteryTemp',
  'controllerTemp',
  'voltage',
  'firmware',
  'odometer',
];

export const DEFAULT_PERSISTED_DATA: PersistedAppData = {
  settings: {
    theme: 'dark',
    language: 'de',
    distanceUnit: 'km',
    tempUnit: 'C',
    dashboardOrder: [...DEFAULT_DASHBOARD_ORDER],
    visibleWidgets: [...DEFAULT_DASHBOARD_ORDER],
    activeProfileId: 'default-standard',
    notifications: {
      disconnectAlert: true,
      highTempAlert: true,
      lowBatteryAlert: true,
      browserNotificationsGranted: false,
    },
    bluetooth: {
      defaultScanVendor: 'all',
      pollingIntervalSeconds: 0,
      autoSaveDiagnosticsOnRead: false,
    },
  },
  savedScooters: [],
  profiles: [
    {
      id: 'default-standard',
      name: 'Standard (Metrisch)',
      vendor: 'all',
      distanceUnit: 'km',
      tempUnit: 'C',
      tailLightAlwaysOn: false,
      ambientLightEnabled: false,
      zeroStartEnabled: false,
      motorStartSpeedKmh: 5,
      visibleWidgets: [...DEFAULT_DASHBOARD_ORDER],
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'default-minimal',
      name: 'Kompakt-Ansicht',
      vendor: 'all',
      distanceUnit: 'km',
      tempUnit: 'C',
      tailLightAlwaysOn: false,
      ambientLightEnabled: false,
      zeroStartEnabled: false,
      motorStartSpeedKmh: 5,
      visibleWidgets: ['batteryPercent', 'voltage', 'odometer', 'firmware'],
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  diagnosticHistory: [],
  firmwareHistory: [],
  customFirmwarePackages: [],
};

export function loadPersistedData(): PersistedAppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_DATA;
    const parsed = JSON.parse(raw) as Partial<PersistedAppData>;
    const rawProfiles =
      Array.isArray(parsed.profiles) && parsed.profiles.length > 0
        ? parsed.profiles
        : DEFAULT_PERSISTED_DATA.profiles;

    return {
      settings: {
        ...DEFAULT_PERSISTED_DATA.settings,
        ...(parsed.settings ?? {}),
        notifications: {
          ...DEFAULT_PERSISTED_DATA.settings.notifications,
          ...(parsed.settings?.notifications ?? {}),
        },
        bluetooth: {
          ...DEFAULT_PERSISTED_DATA.settings.bluetooth,
          ...(parsed.settings?.bluetooth ?? {}),
        },
        dashboardOrder:
          Array.isArray(parsed.settings?.dashboardOrder) && parsed.settings.dashboardOrder.length > 0
            ? parsed.settings.dashboardOrder
            : [...DEFAULT_DASHBOARD_ORDER],
        visibleWidgets:
          Array.isArray(parsed.settings?.visibleWidgets) && parsed.settings.visibleWidgets.length > 0
            ? parsed.settings.visibleWidgets
            : [...DEFAULT_DASHBOARD_ORDER],
      },
      savedScooters: Array.isArray(parsed.savedScooters) ? parsed.savedScooters : [],
      profiles: rawProfiles.map((p) => ({
        ...p,
        zeroStartEnabled: Boolean(p.zeroStartEnabled),
        motorStartSpeedKmh: typeof p.motorStartSpeedKmh === 'number' ? p.motorStartSpeedKmh : 5,
      })),
      diagnosticHistory: Array.isArray(parsed.diagnosticHistory) ? parsed.diagnosticHistory : [],
      firmwareHistory: Array.isArray(parsed.firmwareHistory) ? parsed.firmwareHistory : [],
      customFirmwarePackages: Array.isArray(parsed.customFirmwarePackages)
        ? parsed.customFirmwarePackages
        : [],
    };
  } catch {
    return DEFAULT_PERSISTED_DATA;
  }
}

export function savePersistedData(data: PersistedAppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPersistedData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
