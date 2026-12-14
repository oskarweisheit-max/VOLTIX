import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { bluetoothManager, BleSnapshot } from '../ble/bluetoothManager';
import { ParsedFirmwarePackage } from '../ble/firmwareParser';
import { ScanFilterVendor } from '../ble/profiles';
import { FirmwareTargetMcu, PROTOCOL_ADDR } from '../ble/protocol';
import { getTranslations, Translations } from '../i18n/translations';
import { clearPersistedData, DEFAULT_PERSISTED_DATA, loadPersistedData, savePersistedData } from './storage';
import {
  AppSettings,
  AppTab,
  DashboardWidgetId,
  DiagnosticSnapshot,
  DistanceUnit,
  FirmwareHistoryEntry,
  Language,
  PersistedAppData,
  SavedFirmwarePackageMeta,
  SavedScooter,
  ScooterConfigProfile,
  TempUnit,
  ThemeMode,
} from './types';

interface AppContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  data: PersistedAppData;
  t: Translations;
  ble: BleSnapshot;
  resolvedTheme: 'dark' | 'light';
  banner: { level: 'info' | 'warning' | 'danger' | 'success'; message: string } | null;
  dismissBanner: () => void;
  // Actions
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: Language) => void;
  setDistanceUnit: (unit: DistanceUnit) => void;
  setTempUnit: (unit: TempUnit) => void;
  toggleWidgetVisibility: (id: DashboardWidgetId) => void;
  moveWidgetOrder: (id: DashboardWidgetId, direction: 'up' | 'down') => void;
  updateNotifications: (patch: Partial<AppSettings['notifications']>) => void;
  updateBluetoothSettings: (patch: Partial<AppSettings['bluetooth']>) => void;
  requestBrowserNotifications: () => Promise<void>;
  scanAndConnect: (filterVendor?: ScanFilterVendor) => Promise<void>;
  disconnect: () => Promise<void>;
  refreshTelemetry: () => Promise<void>;
  checkBluetoothAdapter: () => Promise<void>;
  clearBleLogs: () => void;
  renameSavedScooter: (id: string, customLabel: string) => void;
  deleteSavedScooter: (id: string) => void;
  createProfile: (name: string, vendor: ScooterConfigProfile['vendor']) => void;
  applyProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  updateProfileToggle: (
    profileId: string,
    field: 'tailLightAlwaysOn' | 'ambientLightEnabled',
    value: boolean
  ) => void;
  setZeroStart: (enabled: boolean, speedKmh?: number) => Promise<'acked' | 'local_only'>;
  flashCustomFirmware: (
    pkg: ParsedFirmwarePackage,
    targetOverride?: FirmwareTargetMcu
  ) => Promise<void>;
  abortFirmwareFlash: () => void;
  resetFlashProgress: () => void;
  saveFirmwarePackageMeta: (pkg: ParsedFirmwarePackage) => void;
  deleteFirmwarePackageMeta: (id: string) => void;
  saveDiagnosticSnapshot: (note?: string) => boolean;
  deleteDiagnosticSnapshot: (id: string) => void;
  clearDiagnosticHistory: () => void;
  clearFirmwareHistory: () => void;
  exportAllDataJson: () => string;
  resetAllAppData: () => void;
  // Unit formatters
  formatTemp: (tempC: number | null) => string;
  formatDistance: (km: number | null) => string;
  formatVoltage: (volts: number | null) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [data, setData] = useState<PersistedAppData>(() => loadPersistedData());
  const [ble, setBle] = useState<BleSnapshot>(() => bluetoothManager.getSnapshot());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
  );
  const [banner, setBanner] = useState<AppContextValue['banner']>(null);

  const prevStatusRef = useRef(ble.status);
  const lastRecordedFwRef = useRef<string | null>(null);
  const alertedTempRef = useRef(false);
  const alertedBatteryRef = useRef(false);

  const resolvedTheme: 'dark' | 'light' =
    data.settings.theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : data.settings.theme;

  const t = useMemo(() => getTranslations(data.settings.language), [data.settings.language]);

  // Listen to OS theme changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Apply .dark class to <html> immediately
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#080A0C' : '#F3F5F7');
    }
  }, [resolvedTheme]);

  // Update document lang
  useEffect(() => {
    document.documentElement.lang = data.settings.language;
  }, [data.settings.language]);

  // Persist data changes
  useEffect(() => {
    savePersistedData(data);
  }, [data]);

  const showAlert = useCallback(
    (level: 'info' | 'warning' | 'danger' | 'success', message: string, useBrowserNotif = false) => {
      setBanner({ level, message });
      if (
        useBrowserNotif &&
        data.settings.notifications.browserNotificationsGranted &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('VOLTIX', { body: message });
        } catch {
          // Ignore browser notification errors in restricted iframes
        }
      }
    },
    [data.settings.notifications.browserNotificationsGranted]
  );

  // Subscribe to BLE manager
  useEffect(() => {
    const unsubscribe = bluetoothManager.subscribe((snapshot) => {
      setBle(snapshot);
    });
    void bluetoothManager.checkAvailability();
    return unsubscribe;
  }, []);

  // Update BLE polling when setting or connection changes
  useEffect(() => {
    if (ble.status === 'connected') {
      bluetoothManager.setPollingInterval(data.settings.bluetooth.pollingIntervalSeconds);
    } else {
      bluetoothManager.setPollingInterval(0);
    }
  }, [ble.status, data.settings.bluetooth.pollingIntervalSeconds]);

  // React to connection transitions, save scooter metadata & firmware history
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = ble.status;

    if (prev === 'connected' && ble.status === 'disconnected') {
      if (data.settings.notifications.disconnectAlert) {
        showAlert(
          'warning',
          data.settings.language === 'en'
            ? 'Scooter Bluetooth connection ended.'
            : 'Bluetooth-Verbindung zum Scooter wurde beendet.',
          true
        );
      }
      alertedTempRef.current = false;
      alertedBatteryRef.current = false;
      lastRecordedFwRef.current = null;
    }

    if (ble.status === 'connected' && ble.deviceInfo) {
      const info = ble.deviceInfo;
      setData((curr) => {
        const existingIdx = curr.savedScooters.findIndex((s) => s.bleDeviceId === info.id);
        const updatedItem: SavedScooter = {
          id: existingIdx >= 0 ? curr.savedScooters[existingIdx].id : `sc-${Date.now()}`,
          bleDeviceId: info.id,
          name: info.name,
          customLabel: existingIdx >= 0 ? curr.savedScooters[existingIdx].customLabel : info.name,
          vendor: ble.profile.vendor,
          modelNumber: info.modelNumber,
          serialNumber: info.serialNumber,
          lastConnectedAt: new Date().toISOString(),
          lastFirmware: ble.telemetry.escVersion || ble.telemetry.bleVersion || info.firmwareRevision || null,
        };
        const nextSaved =
          existingIdx >= 0
            ? curr.savedScooters.map((s, idx) => (idx === existingIdx ? updatedItem : s))
            : [updatedItem, ...curr.savedScooters];
        return { ...curr, savedScooters: nextSaved };
      });
    }
  }, [ble.status, ble.deviceInfo, ble.profile.vendor, ble.telemetry.bleVersion, ble.telemetry.escVersion, data.settings.language, data.settings.notifications.disconnectAlert, showAlert]);

  // Record firmware versions to history whenever real firmware version data arrives
  useEffect(() => {
    if (ble.status !== 'connected' || !ble.deviceInfo) return;
    const { escVersion, bleVersion, bmsVersion } = ble.telemetry;
    if (!escVersion && !bleVersion && !bmsVersion) return;

    const fingerprint = `${ble.deviceInfo.id}|${escVersion ?? '-'}|${bleVersion ?? '-'}|${bmsVersion ?? '-'}`;
    if (lastRecordedFwRef.current === fingerprint) return;
    lastRecordedFwRef.current = fingerprint;

    const entry: FirmwareHistoryEntry = {
      id: `fw-${Date.now()}`,
      timestamp: new Date().toISOString(),
      deviceId: ble.deviceInfo.id,
      deviceName: ble.deviceInfo.name,
      vendor: ble.profile.vendor,
      escVersion,
      bleVersion,
      bmsVersion,
    };

    setData((curr) => ({
      ...curr,
      firmwareHistory: [entry, ...curr.firmwareHistory].slice(0, 40),
    }));
  }, [ble.status, ble.deviceInfo, ble.profile.vendor, ble.telemetry]);

  // Real threshold alerts
  useEffect(() => {
    if (ble.status !== 'connected') return;
    if (
      data.settings.notifications.highTempAlert &&
      ble.telemetry.batteryTempC !== null &&
      ble.telemetry.batteryTempC >= 45 &&
      !alertedTempRef.current
    ) {
      alertedTempRef.current = true;
      showAlert(
        'danger',
        data.settings.language === 'en'
          ? `High battery temperature: ${ble.telemetry.batteryTempC} °C`
          : `Hohe Batterietemperatur: ${ble.telemetry.batteryTempC} °C`,
        true
      );
    }
    if (
      data.settings.notifications.lowBatteryAlert &&
      ble.telemetry.batteryPercent !== null &&
      ble.telemetry.batteryPercent <= 20 &&
      !alertedBatteryRef.current
    ) {
      alertedBatteryRef.current = true;
      showAlert(
        'warning',
        data.settings.language === 'en'
          ? `Low battery level: ${ble.telemetry.batteryPercent}%`
          : `Niedriger Akkustand: ${ble.telemetry.batteryPercent} %`,
        true
      );
    }
  }, [ble.status, ble.telemetry.batteryPercent, ble.telemetry.batteryTempC, data.settings.language, data.settings.notifications.highTempAlert, data.settings.notifications.lowBatteryAlert, showAlert]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setData((curr) => ({ ...curr, settings: { ...curr.settings, theme } }));
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setData((curr) => ({ ...curr, settings: { ...curr.settings, language } }));
  }, []);

  const setDistanceUnit = useCallback((distanceUnit: DistanceUnit) => {
    setData((curr) => ({ ...curr, settings: { ...curr.settings, distanceUnit } }));
  }, []);

  const setTempUnit = useCallback((tempUnit: TempUnit) => {
    setData((curr) => ({ ...curr, settings: { ...curr.settings, tempUnit } }));
  }, []);

  const toggleWidgetVisibility = useCallback((id: DashboardWidgetId) => {
    setData((curr) => {
      const exists = curr.settings.visibleWidgets.includes(id);
      if (exists && curr.settings.visibleWidgets.length === 1) {
        return curr;
      }
      const next = exists
        ? curr.settings.visibleWidgets.filter((w) => w !== id)
        : [...curr.settings.visibleWidgets, id];
      return { ...curr, settings: { ...curr.settings, visibleWidgets: next } };
    });
  }, []);

  const moveWidgetOrder = useCallback((id: DashboardWidgetId, direction: 'up' | 'down') => {
    setData((curr) => {
      const order = [...curr.settings.dashboardOrder];
      const idx = order.indexOf(id);
      if (idx === -1) return curr;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= order.length) return curr;
      [order[idx], order[target]] = [order[target], order[idx]];
      return { ...curr, settings: { ...curr.settings, dashboardOrder: order } };
    });
  }, []);

  const updateNotifications = useCallback((patch: Partial<AppSettings['notifications']>) => {
    setData((curr) => ({
      ...curr,
      settings: {
        ...curr.settings,
        notifications: { ...curr.settings.notifications, ...patch },
      },
    }));
  }, []);

  const updateBluetoothSettings = useCallback((patch: Partial<AppSettings['bluetooth']>) => {
    setData((curr) => ({
      ...curr,
      settings: {
        ...curr.settings,
        bluetooth: { ...curr.settings.bluetooth, ...patch },
      },
    }));
  }, []);

  const requestBrowserNotifications = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      showAlert(
        'info',
        data.settings.language === 'en'
          ? 'Browser notifications unavailable; in-app alerts remain active.'
          : 'Browser-Benachrichtigungen nicht verfügbar; In-App-Hinweise bleiben aktiv.'
      );
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      updateNotifications({ browserNotificationsGranted: permission === 'granted' });
      if (permission === 'granted') {
        showAlert(
          'success',
          data.settings.language === 'en' ? 'Notifications enabled.' : 'Benachrichtigungen aktiviert.'
        );
      }
    } catch {
      updateNotifications({ browserNotificationsGranted: false });
    }
  }, [data.settings.language, showAlert, updateNotifications]);

  const scanAndConnect = useCallback(
    async (filterVendor?: ScanFilterVendor) => {
      const chosen = filterVendor ?? data.settings.bluetooth.defaultScanVendor;
      const info = await bluetoothManager.scanAndConnect(chosen);
      if (info && data.settings.bluetooth.autoSaveDiagnosticsOnRead) {
        const snap = bluetoothManager.getSnapshot();
        const entry: DiagnosticSnapshot = {
          id: `diag-${Date.now()}`,
          timestamp: new Date().toISOString(),
          deviceName: info.name,
          vendor: snap.profile.vendor,
          batteryPercent: snap.telemetry.batteryPercent,
          batteryTempC: snap.telemetry.batteryTempC,
          controllerTempC: snap.telemetry.controllerTempC,
          voltageV: snap.telemetry.voltageV,
          odometerKm: snap.telemetry.odometerKm,
          escVersion: snap.telemetry.escVersion,
          bleVersion: snap.telemetry.bleVersion,
          bmsVersion: snap.telemetry.bmsVersion,
          errorCodes: [...snap.telemetry.errorCodes],
          note: 'Auto-snapshot on connect',
        };
        setData((curr) => ({
          ...curr,
          diagnosticHistory: [entry, ...curr.diagnosticHistory].slice(0, 100),
        }));
      }
    },
    [data.settings.bluetooth.autoSaveDiagnosticsOnRead, data.settings.bluetooth.defaultScanVendor]
  );

  const disconnect = useCallback(async () => {
    await bluetoothManager.disconnect();
  }, []);

  const refreshTelemetry = useCallback(async () => {
    await bluetoothManager.requestTelemetryRead();
  }, []);

  const checkBluetoothAdapter = useCallback(async () => {
    await bluetoothManager.checkAvailability();
  }, []);

  const clearBleLogs = useCallback(() => {
    bluetoothManager.clearLogs();
  }, []);

  const renameSavedScooter = useCallback((id: string, customLabel: string) => {
    const trimmed = customLabel.trim();
    if (!trimmed) return;
    setData((curr) => ({
      ...curr,
      savedScooters: curr.savedScooters.map((s) => (s.id === id ? { ...s, customLabel: trimmed } : s)),
    }));
  }, []);

  const deleteSavedScooter = useCallback((id: string) => {
    setData((curr) => ({
      ...curr,
      savedScooters: curr.savedScooters.filter((s) => s.id !== id),
    }));
  }, []);

  const createProfile = useCallback((name: string, vendor: ScooterConfigProfile['vendor']) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setData((curr) => {
      const profile: ScooterConfigProfile = {
        id: `prof-${Date.now()}`,
        name: trimmed,
        vendor,
        distanceUnit: curr.settings.distanceUnit,
        tempUnit: curr.settings.tempUnit,
        tailLightAlwaysOn: false,
        ambientLightEnabled: false,
        zeroStartEnabled: false,
        motorStartSpeedKmh: 5,
        visibleWidgets: [...curr.settings.visibleWidgets],
        createdAt: new Date().toISOString(),
      };
      return {
        ...curr,
        profiles: [profile, ...curr.profiles],
        settings: { ...curr.settings, activeProfileId: profile.id },
      };
    });
  }, []);

  const applyProfile = useCallback((id: string) => {
    setData((curr) => {
      const prof = curr.profiles.find((p) => p.id === id);
      if (!prof) return curr;
      return {
        ...curr,
        settings: {
          ...curr.settings,
          activeProfileId: prof.id,
          distanceUnit: prof.distanceUnit,
          tempUnit: prof.tempUnit,
          visibleWidgets: [...prof.visibleWidgets],
        },
      };
    });
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setData((curr) => {
      if (curr.profiles.length <= 1) return curr;
      const nextProfiles = curr.profiles.filter((p) => p.id !== id);
      const nextActive =
        curr.settings.activeProfileId === id ? nextProfiles[0]?.id ?? null : curr.settings.activeProfileId;
      return {
        ...curr,
        profiles: nextProfiles,
        settings: { ...curr.settings, activeProfileId: nextActive },
      };
    });
  }, []);

  const updateProfileToggle = useCallback(
    (profileId: string, field: 'tailLightAlwaysOn' | 'ambientLightEnabled', value: boolean) => {
      setData((curr) => ({
        ...curr,
        profiles: curr.profiles.map((p) => (p.id === profileId ? { ...p, [field]: value } : p)),
      }));
    },
    []
  );

  const setZeroStart = useCallback(
    async (enabled: boolean, speedKmh?: number): Promise<'acked' | 'local_only'> => {
      const targetSpeed = enabled ? 0 : (speedKmh && speedKmh > 0 ? speedKmh : 5);
      setData((curr) => {
        const activeId = curr.settings.activeProfileId ?? curr.profiles[0]?.id;
        return {
          ...curr,
          profiles: curr.profiles.map((p) =>
            p.id === activeId
              ? { ...p, zeroStartEnabled: enabled, motorStartSpeedKmh: targetSpeed }
              : p
          ),
        };
      });

      if (ble.status === 'connected') {
        // Attempt real ESC start-speed register write (e.g. 0x72 on Ninebot/CFW-compatible controllers)
        const res = await bluetoothManager.writeEscRegister(
          PROTOCOL_ADDR.APP_TO_ESC,
          0x72,
          targetSpeed,
          `Zero-Start (${targetSpeed} km/h)`
        );
        if (res.acked) {
          showAlert('success', t.customize.zeroStartBleSynced);
          return 'acked';
        }
        showAlert('info', t.customize.zeroStartLocalFallback);
        return 'local_only';
      }

      return 'local_only';
    },
    [ble.status, showAlert, t.customize.zeroStartBleSynced, t.customize.zeroStartLocalFallback]
  );

  const saveFirmwarePackageMeta = useCallback((pkg: ParsedFirmwarePackage) => {
    const meta: SavedFirmwarePackageMeta = {
      id: `pkg-${Date.now()}`,
      fileName: pkg.fileName,
      targetMcu: pkg.targetMcu,
      sizeBytes: pkg.sizeBytes,
      crc32Hex: pkg.crc32Hex,
      sha256Short: pkg.sha256Short,
      scooterHint: pkg.scooterHint,
      versionLabel: pkg.versionLabel,
      encrypted: pkg.encrypted,
      addedAt: new Date().toISOString(),
    };
    setData((curr) => {
      const filtered = curr.customFirmwarePackages.filter((item) => item.crc32Hex !== meta.crc32Hex);
      return {
        ...curr,
        customFirmwarePackages: [meta, ...filtered].slice(0, 20),
      };
    });
  }, []);

  const deleteFirmwarePackageMeta = useCallback((id: string) => {
    setData((curr) => ({
      ...curr,
      customFirmwarePackages: curr.customFirmwarePackages.filter((item) => item.id !== id),
    }));
  }, []);

  const flashCustomFirmware = useCallback(
    async (pkg: ParsedFirmwarePackage, targetOverride?: FirmwareTargetMcu) => {
      const target = targetOverride ?? pkg.targetMcu;
      const result = await bluetoothManager.flashFirmware(pkg, target, data.settings.language);
      if (result.success && ble.deviceInfo) {
        const entry: FirmwareHistoryEntry = {
          id: `fw-flash-${Date.now()}`,
          timestamp: new Date().toISOString(),
          deviceId: ble.deviceInfo.id,
          deviceName: ble.deviceInfo.name,
          vendor: ble.profile.vendor,
          escVersion: target === 'ESC' ? pkg.versionLabel ?? pkg.fileName : ble.telemetry.escVersion,
          bleVersion: target === 'BLE' ? pkg.versionLabel ?? pkg.fileName : ble.telemetry.bleVersion,
          bmsVersion: target === 'BMS' ? pkg.versionLabel ?? pkg.fileName : ble.telemetry.bmsVersion,
          source: 'flashed',
          packageName: pkg.fileName,
        };
        setData((curr) => ({
          ...curr,
          firmwareHistory: [entry, ...curr.firmwareHistory].slice(0, 40),
        }));
        showAlert('success', result.message);
      } else {
        showAlert('warning', result.message);
      }
    },
    [ble.deviceInfo, ble.profile.vendor, ble.telemetry, data.settings.language, showAlert]
  );

  const abortFirmwareFlash = useCallback(() => {
    bluetoothManager.abortFlash();
  }, []);

  const resetFlashProgress = useCallback(() => {
    bluetoothManager.resetFlashProgress();
  }, []);

  const saveDiagnosticSnapshot = useCallback(
    (note = ''): boolean => {
      if (ble.status !== 'connected' || !ble.deviceInfo) return false;
      const entry: DiagnosticSnapshot = {
        id: `diag-${Date.now()}`,
        timestamp: new Date().toISOString(),
        deviceName: ble.deviceInfo.name,
        vendor: ble.profile.vendor,
        batteryPercent: ble.telemetry.batteryPercent,
        batteryTempC: ble.telemetry.batteryTempC,
        controllerTempC: ble.telemetry.controllerTempC,
        voltageV: ble.telemetry.voltageV,
        odometerKm: ble.telemetry.odometerKm,
        escVersion: ble.telemetry.escVersion,
        bleVersion: ble.telemetry.bleVersion,
        bmsVersion: ble.telemetry.bmsVersion,
        errorCodes: [...ble.telemetry.errorCodes],
        note: note.trim(),
      };
      setData((curr) => ({
        ...curr,
        diagnosticHistory: [entry, ...curr.diagnosticHistory].slice(0, 100),
      }));
      showAlert('success', t.diagnostics.snapshotSavedToast);
      return true;
    },
    [ble, showAlert, t.diagnostics.snapshotSavedToast]
  );

  const deleteDiagnosticSnapshot = useCallback((id: string) => {
    setData((curr) => ({
      ...curr,
      diagnosticHistory: curr.diagnosticHistory.filter((d) => d.id !== id),
    }));
  }, []);

  const clearDiagnosticHistory = useCallback(() => {
    setData((curr) => ({ ...curr, diagnosticHistory: [] }));
  }, []);

  const clearFirmwareHistory = useCallback(() => {
    setData((curr) => ({ ...curr, firmwareHistory: [] }));
  }, []);

  const exportAllDataJson = useCallback(() => {
    return JSON.stringify(
      {
        app: 'VOLTIX',
        exportedAt: new Date().toISOString(),
        ...data,
      },
      null,
      2
    );
  }, [data]);

  const resetAllAppData = useCallback(() => {
    clearPersistedData();
    setData(DEFAULT_PERSISTED_DATA);
    setBanner({
      level: 'info',
      message:
        data.settings.language === 'en' ? 'All local app data cleared.' : 'Alle lokalen App-Daten zurückgesetzt.',
    });
  }, [data.settings.language]);

  const formatTemp = useCallback(
    (tempC: number | null): string => {
      if (tempC === null) return '—';
      if (data.settings.tempUnit === 'F') {
        const f = tempC * 1.8 + 32;
        return `${f.toFixed(1)} °F`;
      }
      return `${tempC.toFixed(1)} °C`;
    },
    [data.settings.tempUnit]
  );

  const formatDistance = useCallback(
    (km: number | null): string => {
      if (km === null) return '—';
      if (data.settings.distanceUnit === 'mi') {
        return `${(km * 0.621371).toFixed(1)} mi`;
      }
      return `${km.toFixed(1)} km`;
    },
    [data.settings.distanceUnit]
  );

  const formatVoltage = useCallback((volts: number | null): string => {
    if (volts === null) return '—';
    return `${volts.toFixed(2)} V`;
  }, []);

  const value: AppContextValue = {
    activeTab,
    setActiveTab,
    data,
    t,
    ble,
    resolvedTheme,
    banner,
    dismissBanner: () => setBanner(null),
    setTheme,
    setLanguage,
    setDistanceUnit,
    setTempUnit,
    toggleWidgetVisibility,
    moveWidgetOrder,
    updateNotifications,
    updateBluetoothSettings,
    requestBrowserNotifications,
    scanAndConnect,
    disconnect,
    refreshTelemetry,
    checkBluetoothAdapter,
    clearBleLogs,
    renameSavedScooter,
    deleteSavedScooter,
    createProfile,
    applyProfile,
    deleteProfile,
    updateProfileToggle,
    setZeroStart,
    flashCustomFirmware,
    abortFirmwareFlash,
    resetFlashProgress,
    saveFirmwarePackageMeta,
    deleteFirmwarePackageMeta,
    saveDiagnosticSnapshot,
    deleteDiagnosticSnapshot,
    clearDiagnosticHistory,
    clearFirmwareHistory,
    exportAllDataJson,
    resetAllAppData,
    formatTemp,
    formatDistance,
    formatVoltage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
