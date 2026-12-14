import React, { useState } from 'react';
import { Bell, Download, Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import { BLE_UUIDS } from '../ble/uuids';
import { ScanFilterVendor } from '../ble/profiles';
import { SecondaryButton, SectionHeader, SurfaceCard, ToggleSwitch } from '../components/UiPrimitives';
import { useApp } from '../state/AppContext';
import { ThemeMode } from '../state/types';

function triggerDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const SettingsScreen: React.FC = () => {
  const {
    data,
    t,
    setTheme,
    setLanguage,
    setDistanceUnit,
    setTempUnit,
    updateNotifications,
    updateBluetoothSettings,
    requestBrowserNotifications,
    clearBleLogs,
    deleteSavedScooter,
    setActiveTab,
    exportAllDataJson,
    resetAllAppData,
  } = useApp();

  const [showResetModal, setShowResetModal] = useState(false);

  const themeOptions: Array<{ id: ThemeMode; label: string; icon: React.ReactNode }> = [
    { id: 'dark', label: t.settings.themeDark, icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
    { id: 'light', label: t.settings.themeLight, icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
    { id: 'system', label: t.settings.themeSystem, icon: <Monitor className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div className="view-enter space-y-6">
      <SectionHeader title={t.settings.title} subtitle={t.settings.subtitle} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Appearance & Language */}
        <SurfaceCard className="space-y-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.settings.appearanceSection}</h3>

          <div className="space-y-2">
            <p className="text-xs text-[var(--text-secondary)]">{t.settings.themeLabel}</p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
              {themeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    data.settings.theme === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[var(--text-secondary)]">{t.settings.languageLabel}</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
              <button
                type="button"
                onClick={() => setLanguage('de')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  data.settings.language === 'de'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Deutsch
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  data.settings.language === 'en'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
            <p className="text-xs font-medium text-[var(--text-secondary)]">{t.settings.unitsSection}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--bg-elevated)] p-1">
                <button
                  type="button"
                  onClick={() => setDistanceUnit('km')}
                  className={`min-h-[36px] rounded-md text-xs font-medium ${
                    data.settings.distanceUnit === 'km'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  km
                </button>
                <button
                  type="button"
                  onClick={() => setDistanceUnit('mi')}
                  className={`min-h-[36px] rounded-md text-xs font-medium ${
                    data.settings.distanceUnit === 'mi'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  mi
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--bg-elevated)] p-1">
                <button
                  type="button"
                  onClick={() => setTempUnit('C')}
                  className={`min-h-[36px] rounded-md text-xs font-medium ${
                    data.settings.tempUnit === 'C'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  °C
                </button>
                <button
                  type="button"
                  onClick={() => setTempUnit('F')}
                  className={`min-h-[36px] rounded-md text-xs font-medium ${
                    data.settings.tempUnit === 'F'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  °F
                </button>
              </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Notifications */}
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t.settings.notificationsSection}
            </h3>
            <button
              type="button"
              onClick={() => void requestBrowserNotifications()}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              System-Push
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm text-[var(--text-primary)]">{t.settings.disconnectAlertLabel}</span>
              <ToggleSwitch
                checked={data.settings.notifications.disconnectAlert}
                onChange={(v) => updateNotifications({ disconnectAlert: v })}
                label={t.settings.disconnectAlertLabel}
              />
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm text-[var(--text-primary)]">{t.settings.highTempAlertLabel}</span>
              <ToggleSwitch
                checked={data.settings.notifications.highTempAlert}
                onChange={(v) => updateNotifications({ highTempAlert: v })}
                label={t.settings.highTempAlertLabel}
              />
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm text-[var(--text-primary)]">{t.settings.lowBatteryAlertLabel}</span>
              <ToggleSwitch
                checked={data.settings.notifications.lowBatteryAlert}
                onChange={(v) => updateNotifications({ lowBatteryAlert: v })}
                label={t.settings.lowBatteryAlertLabel}
              />
            </div>
          </div>
        </SurfaceCard>

        {/* Bluetooth Settings */}
        <SurfaceCard className="space-y-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.settings.bluetoothSection}</h3>

          <div className="flex items-center justify-between gap-4">
            <label htmlFor="default-vendor-select" className="text-sm text-[var(--text-primary)]">
              {t.settings.defaultVendorLabel}
            </label>
            <select
              id="default-vendor-select"
              value={data.settings.bluetooth.defaultScanVendor}
              onChange={(e) =>
                updateBluetoothSettings({ defaultScanVendor: e.target.value as ScanFilterVendor })
              }
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="all">{t.connect.filterAll}</option>
              <option value="xiaomi">{t.connect.filterXiaomi}</option>
              <option value="ninebot">{t.connect.filterNinebot}</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <label htmlFor="polling-select" className="text-sm text-[var(--text-primary)]">
              {t.settings.pollingIntervalLabel}
            </label>
            <select
              id="polling-select"
              value={data.settings.bluetooth.pollingIntervalSeconds}
              onChange={(e) =>
                updateBluetoothSettings({
                  pollingIntervalSeconds: Number(e.target.value) as 0 | 5 | 10,
                })
              }
              className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value={0}>{t.settings.pollingManual}</option>
              <option value={5}>5 s</option>
              <option value={10}>10 s</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-3">
            <span className="text-sm text-[var(--text-primary)]">{t.settings.autoSaveDiagLabel}</span>
            <ToggleSwitch
              checked={data.settings.bluetooth.autoSaveDiagnosticsOnRead}
              onChange={(v) => updateBluetoothSettings({ autoSaveDiagnosticsOnRead: v })}
              label={t.settings.autoSaveDiagLabel}
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <SecondaryButton onClick={clearBleLogs}>{t.settings.clearLogsBtn}</SecondaryButton>
            <SecondaryButton onClick={() => setActiveTab('customize')}>
              {t.customize.dashboardSection}
            </SecondaryButton>
          </div>
        </SurfaceCard>

        {/* Saved Scooters */}
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t.settings.savedScootersSection}
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('connect')}
              className="text-xs font-medium text-[var(--accent)] hover:underline"
            >
              {t.nav.connect}
            </button>
          </div>
          {data.savedScooters.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">{t.common.noDataRecorded}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {data.savedScooters.map((sc) => (
                <div key={sc.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{sc.customLabel}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{sc.vendor}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSavedScooter(sc.id)}
                    aria-label={t.common.delete}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </div>

      {/* Privacy & Storage */}
      <SurfaceCard className="space-y-4">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.settings.privacySection}</h3>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{t.settings.privacyText}</p>
        <div className="flex flex-wrap gap-3">
          <SecondaryButton
            onClick={() => triggerDownload('voltix-backup.json', exportAllDataJson())}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t.common.exportJson}
          </SecondaryButton>
          <SecondaryButton danger onClick={() => setShowResetModal(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t.settings.resetAppBtn}
          </SecondaryButton>
        </div>
      </SurfaceCard>

      {/* App Info & Architecture / Documented UUIDs */}
      <SurfaceCard className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.settings.appInfoSection}</h3>
          <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">VOLTIX 1.0</span>
        </div>

        <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-xs font-semibold text-[var(--text-primary)]">{t.settings.architectureTitle}</p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t.settings.architectureDesc}</p>
        </div>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-xs font-semibold text-[var(--text-primary)]">{t.settings.protocolRefTitle}</p>
          <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
              <dt className="text-[var(--text-secondary)]">Nordic UART Service</dt>
              <dd className="font-mono-tabular mt-0.5 break-all text-[var(--text-primary)]">
                {BLE_UUIDS.NORDIC_UART_SERVICE}
              </dd>
            </div>
            <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
              <dt className="text-[var(--text-secondary)]">NUS TX / RX</dt>
              <dd className="font-mono-tabular mt-0.5 break-all text-[var(--text-primary)]">
                {BLE_UUIDS.NORDIC_UART_TX}
                <br />
                {BLE_UUIDS.NORDIC_UART_RX}
              </dd>
            </div>
            <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
              <dt className="text-[var(--text-secondary)]">Device Information (SIG)</dt>
              <dd className="font-mono-tabular mt-0.5 break-all text-[var(--text-primary)]">
                {BLE_UUIDS.DEVICE_INFO_SERVICE}
              </dd>
            </div>
            <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
              <dt className="text-[var(--text-secondary)]">Battery Service (SIG)</dt>
              <dd className="font-mono-tabular mt-0.5 break-all text-[var(--text-primary)]">
                {BLE_UUIDS.BATTERY_SERVICE}
              </dd>
            </div>
          </dl>
        </div>
      </SurfaceCard>

      {/* In-App Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h3 id="reset-modal-title" className="text-base font-semibold text-[var(--text-primary)]">
              {t.settings.resetConfirmTitle}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">{t.settings.resetConfirmBody}</p>
            <div className="flex justify-end gap-3 pt-2">
              <SecondaryButton onClick={() => setShowResetModal(false)}>
                {t.common.cancel}
              </SecondaryButton>
              <SecondaryButton
                danger
                onClick={() => {
                  resetAllAppData();
                  setShowResetModal(false);
                }}
              >
                {t.common.confirm}
              </SecondaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
