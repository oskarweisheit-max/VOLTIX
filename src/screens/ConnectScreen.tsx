import React, { useState } from 'react';
import {
  Bluetooth,
  BluetoothOff,
  Check,
  Edit3,
  Info,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ScanFilterVendor } from '../ble/profiles';
import {
  getConnectionLabel,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SurfaceCard,
} from '../components/UiPrimitives';
import { useApp } from '../state/AppContext';

export const ConnectScreen: React.FC = () => {
  const {
    ble,
    data,
    t,
    scanAndConnect,
    disconnect,
    refreshTelemetry,
    checkBluetoothAdapter,
    clearBleLogs,
    renameSavedScooter,
    deleteSavedScooter,
  } = useApp();

  const [vendorFilter, setVendorFilter] = useState<ScanFilterVendor>(
    data.settings.bluetooth.defaultScanVendor
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const isConnected = ble.status === 'connected';
  const isBusy = ble.status === 'scanning' || ble.status === 'connecting' || ble.status === 'disconnecting';

  const handleSaveRename = (id: string) => {
    if (draftName.trim()) {
      renameSavedScooter(id, draftName);
    }
    setEditingId(null);
    setDraftName('');
  };

  return (
    <div className="view-enter space-y-6">
      <SectionHeader title={t.connect.title} subtitle={t.connect.subtitle} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Scanner & Adapter Control */}
        <SurfaceCard className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent)]">
                {ble.supported && ble.adapterAvailable !== false ? (
                  <Bluetooth className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <BluetoothOff className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.connect.adapterStatusLabel}</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {getConnectionLabel(ble.status, t)}
                </p>
              </div>
            </div>
            <SecondaryButton onClick={() => void checkBluetoothAdapter()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t.connect.checkAdapterBtn}
            </SecondaryButton>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              {t.connect.filterLabel}
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
              {(
                [
                  { id: 'all', label: t.connect.filterAll },
                  { id: 'xiaomi', label: t.connect.filterXiaomi },
                  { id: 'ninebot', label: t.connect.filterNinebot },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVendorFilter(opt.id)}
                  className={`min-h-[40px] whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    vendorFilter === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {!isConnected ? (
              <PrimaryButton
                fullWidth
                disabled={!ble.supported || isBusy}
                onClick={() => void scanAndConnect(vendorFilter)}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                {isBusy ? getConnectionLabel(ble.status, t) : t.connect.scanBtn}
              </PrimaryButton>
            ) : (
              <>
                <PrimaryButton onClick={() => void refreshTelemetry()}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  {t.connect.readInfoBtn}
                </PrimaryButton>
                <SecondaryButton danger onClick={() => void disconnect()}>
                  {t.connect.disconnectBtn}
                </SecondaryButton>
              </>
            )}
          </div>

          {ble.errorMessage && (
            <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3.5 text-sm text-[var(--danger)]">
              {ble.errorMessage}
            </div>
          )}

          {/* Compatibility Notice */}
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[var(--text-primary)]">{t.connect.compatibilityTitle}</p>
              <p className="mt-1">{t.connect.compatibilityText}</p>
            </div>
          </div>
        </SurfaceCard>

        {/* Live Device Information */}
        <SurfaceCard className="space-y-4 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.connect.deviceInfoTitle}</h3>

          {!ble.deviceInfo ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[var(--text-secondary)]">{t.common.notConnected}</p>
            </div>
          ) : (
            <dl className="divide-y divide-[var(--border-subtle)] text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--text-secondary)]">Name</dt>
                <dd className="truncate font-medium text-[var(--text-primary)]">{ble.deviceInfo.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--text-secondary)]">{t.connect.vendorLabel}</dt>
                <dd className="font-medium text-[var(--text-primary)]">{ble.profile.brandLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--text-secondary)]">{t.connect.modelLabel}</dt>
                <dd className="font-mono-tabular text-[var(--text-primary)]">
                  {ble.deviceInfo.modelNumber ?? t.common.notAvailable}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--text-secondary)]">{t.connect.serialLabel}</dt>
                <dd className="font-mono-tabular text-[var(--text-primary)]">
                  {ble.deviceInfo.serialNumber ?? t.common.notAvailable}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--text-secondary)]">{t.connect.hardwareRevLabel}</dt>
                <dd className="font-mono-tabular text-[var(--text-primary)]">
                  {ble.deviceInfo.hardwareRevision ?? t.common.notAvailable}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--text-secondary)]">{t.connect.firmwareRevLabel}</dt>
                <dd className="font-mono-tabular text-[var(--text-primary)]">
                  {ble.deviceInfo.firmwareRevision ?? ble.telemetry.bleVersion ?? t.common.notAvailable}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[var(--text-secondary)]">{t.connect.servicesLabel}</dt>
                <dd className="mt-1.5 text-xs text-[var(--text-primary)]">
                  {[
                    ble.deviceInfo.hasNordicUartService ? 'Nordic UART (NUS)' : null,
                    ble.deviceInfo.hasBatteryService ? 'Battery (0x180F)' : null,
                    ble.deviceInfo.hasDeviceInfoService ? 'Device Info (0x180A)' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || t.common.notAvailable}
                </dd>
              </div>
            </dl>
          )}
        </SurfaceCard>
      </div>

      {/* Saved Scooters */}
      <SurfaceCard className="space-y-4">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.connect.savedTitle}</h3>
        {data.savedScooters.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">{t.common.noDataRecorded}</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.savedScooters.map((scooter) => {
              const isEditing = editingId === scooter.id;
              return (
                <div key={scooter.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        aria-label={t.connect.renameLabel}
                        className="min-h-[40px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveRename(scooter.id)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-fg)]"
                        aria-label={t.common.save}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                        aria-label={t.common.cancel}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {scooter.customLabel}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {scooter.vendor === 'xiaomi'
                            ? 'Xiaomi'
                            : scooter.vendor === 'ninebot'
                              ? 'Ninebot / Segway'
                              : 'BLE'}
                          {' · '}
                          {new Date(scooter.lastConnectedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(scooter.id);
                            setDraftName(scooter.customLabel);
                          }}
                          aria-label={t.connect.renameLabel}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSavedScooter(scooter.id)}
                          aria-label={t.common.delete}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SurfaceCard>

      {/* Connection Event Log */}
      <SurfaceCard className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.connect.logTitle}</h3>
          {ble.logs.length > 0 && (
            <button
              type="button"
              onClick={clearBleLogs}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {t.common.clear}
            </button>
          )}
        </div>

        {ble.logs.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">{t.connect.noLogs}</p>
        ) : (
          <div className="max-h-64 divide-y divide-[var(--border-subtle)] overflow-y-auto">
            {ble.logs.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 py-2.5 text-xs">
                <span className="font-mono-tabular shrink-0 text-[var(--text-secondary)]">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
                <span
                  className={
                    entry.level === 'error'
                      ? 'text-[var(--danger)]'
                      : entry.level === 'warning'
                        ? 'text-[var(--warning)]'
                        : entry.level === 'success'
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-primary)]'
                  }
                >
                  {entry.message}
                </span>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};
