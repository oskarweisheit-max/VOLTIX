import React from 'react';
import {
  Activity,
  Battery,
  Bluetooth,
  Cpu,
  Gauge,
  Info,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Thermometer,
  Zap,
} from 'lucide-react';
import {
  BatteryGauge,
  getConnectionLabel,
  PrimaryButton,
  SecondaryButton,
  SurfaceCard,
} from '../components/UiPrimitives';
import { useApp } from '../state/AppContext';
import { DashboardWidgetId } from '../state/types';

export const HomeScreen: React.FC = () => {
  const {
    ble,
    data,
    t,
    setActiveTab,
    disconnect,
    refreshTelemetry,
    formatTemp,
    formatDistance,
    formatVoltage,
    applyProfile,
  } = useApp();

  const isConnected = ble.status === 'connected';
  const connectionText = getConnectionLabel(ble.status, t);
  const activeProfile = data.profiles.find((p) => p.id === data.settings.activeProfileId) ?? data.profiles[0];

  const firmwareCombined =
    ble.telemetry.escVersion || ble.telemetry.bleVersion || ble.telemetry.bmsVersion
      ? [
          ble.telemetry.escVersion ? `ESC ${ble.telemetry.escVersion}` : null,
          ble.telemetry.bleVersion ? `BLE ${ble.telemetry.bleVersion}` : null,
          ble.telemetry.bmsVersion ? `BMS ${ble.telemetry.bmsVersion}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : null;

  const widgetDefinitions: Record<
    DashboardWidgetId,
    { label: string; value: string; subtitle: string; icon: React.ReactNode }
  > = {
    batteryPercent: {
      label: t.home.batteryLabel,
      value: ble.telemetry.batteryPercent === null ? '—' : `${ble.telemetry.batteryPercent} %`,
      subtitle:
        ble.telemetry.batteryPercent === null
          ? isConnected
            ? t.common.notAvailable
            : t.common.notConnected
          : t.common.available,
      icon: <Battery className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
    batteryTemp: {
      label: t.home.batteryTempLabel,
      value: formatTemp(ble.telemetry.batteryTempC),
      subtitle:
        ble.telemetry.batteryTempC === null
          ? isConnected
            ? t.common.notAvailable
            : t.common.notConnected
          : t.common.available,
      icon: <Thermometer className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
    controllerTemp: {
      label: t.home.controllerTempLabel,
      value: formatTemp(ble.telemetry.controllerTempC),
      subtitle:
        ble.telemetry.controllerTempC === null
          ? isConnected
            ? t.common.notAvailable
            : t.common.notConnected
          : t.common.available,
      icon: <Cpu className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
    voltage: {
      label: t.home.voltageLabel,
      value: formatVoltage(ble.telemetry.voltageV),
      subtitle:
        ble.telemetry.voltageV === null
          ? isConnected
            ? t.common.notAvailable
            : t.common.notConnected
          : t.common.available,
      icon: <Zap className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
    firmware: {
      label: t.home.firmwareLabel,
      value: firmwareCombined ?? '—',
      subtitle:
        firmwareCombined === null
          ? isConnected
            ? t.common.notAvailable
            : t.common.notConnected
          : t.common.readOnly,
      icon: <Info className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
    odometer: {
      label: t.home.odometerLabel,
      value: formatDistance(ble.telemetry.odometerKm),
      subtitle:
        ble.telemetry.odometerKm === null
          ? isConnected
            ? t.common.notAvailable
            : t.common.notConnected
          : t.common.available,
      icon: <Gauge className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
  };

  const orderedVisibleWidgets = data.settings.dashboardOrder.filter((id) =>
    data.settings.visibleWidgets.includes(id)
  );

  return (
    <div className="view-enter space-y-6">
      {/* Main Hero Dashboard Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SurfaceCard className="lg:col-span-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex-1 space-y-3 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-secondary)] sm:justify-start">
                <Bluetooth className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-medium text-[var(--text-primary)]">{connectionText}</span>
                {isConnected && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{ble.profile.brandLabel}</span>
                  </>
                )}
                {ble.telemetry.lastUpdated && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {new Date(ble.telemetry.lastUpdated).toLocaleTimeString()}
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl [text-wrap:balance]">
                {isConnected && ble.deviceInfo ? ble.deviceInfo.name : t.home.heroTitleDisconnected}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {isConnected && ble.deviceInfo
                  ? `${ble.deviceInfo.modelNumber ?? ble.profile.brandLabel}${
                      ble.deviceInfo.serialNumber ? ` · SN ${ble.deviceInfo.serialNumber}` : ''
                    }`
                  : t.home.heroSubtitleDisconnected}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 sm:justify-start">
                {!isConnected ? (
                  <PrimaryButton onClick={() => setActiveTab('connect')}>
                    <Bluetooth className="h-4 w-4" aria-hidden="true" />
                    {t.home.ctaConnect}
                  </PrimaryButton>
                ) : (
                  <>
                    <PrimaryButton onClick={() => void refreshTelemetry()}>
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      {t.home.ctaReadNow}
                    </PrimaryButton>
                    <SecondaryButton onClick={() => void disconnect()}>
                      {t.home.ctaDisconnect}
                    </SecondaryButton>
                  </>
                )}
                <SecondaryButton onClick={() => setActiveTab('customize')}>
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  {t.nav.customize}
                </SecondaryButton>
              </div>
            </div>

            <BatteryGauge
              percent={ble.telemetry.batteryPercent}
              statusLabel={isConnected ? t.common.notAvailable : t.common.notConnected}
              label={t.home.batteryLabel}
            />
          </div>

          {isConnected && ble.telemetry.authNotice === 'unresponsive_possible_crypto' && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning-soft)] p-3.5 text-sm text-[var(--warning)]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{t.home.cryptoNotice}</p>
            </div>
          )}

          {isConnected && ble.telemetry.authNotice === 'standard_gatt_only' && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-sm text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{t.home.gattOnlyNotice}</p>
            </div>
          )}
        </SurfaceCard>

        {/* Quick Actions / Profile Summary */}
        <SurfaceCard className="flex flex-col justify-between gap-5 lg:col-span-4">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{t.home.activeProfileLabel}</h2>
            <p className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {activeProfile?.name ?? '—'}
            </p>
            <div className="flex flex-wrap gap-2">
              {data.profiles.slice(0, 3).map((profile) => {
                const isActive = profile.id === data.settings.activeProfileId;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => applyProfile(profile.id)}
                    className={`min-h-[36px] whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {profile.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {t.home.hardwareHonestyNotice}
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('diagnostics')}
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              {t.diagnostics.title}
            </button>
          </div>
        </SurfaceCard>
      </div>

      {/* Configurable Telemetry Grid */}
      <section aria-label="Telemetry metrics">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {orderedVisibleWidgets.map((widgetId) => {
            const widget = widgetDefinitions[widgetId];
            return (
              <SurfaceCard key={widgetId} className="flex flex-col justify-between gap-3 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                    {widget.label}
                  </span>
                  {widget.icon}
                </div>
                <div>
                  <p className="font-mono-tabular truncate text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                    {widget.value}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{widget.subtitle}</p>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      </section>

      {/* Saved Scooters Section */}
      <SurfaceCard>
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">{t.home.savedScootersTitle}</h2>
          <button
            type="button"
            onClick={() => setActiveTab('connect')}
            className="text-sm font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            {t.nav.connect}
          </button>
        </div>

        {data.savedScooters.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">{t.home.noSavedScooters}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.home.noSavedScootersHint}</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.savedScooters.map((scooter) => (
              <div key={scooter.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {scooter.customLabel}
                  </p>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {scooter.vendor === 'xiaomi'
                      ? 'Xiaomi'
                      : scooter.vendor === 'ninebot'
                        ? 'Ninebot / Segway'
                        : 'BLE'}
                    {' · '}
                    {new Date(scooter.lastConnectedAt).toLocaleDateString()}
                    {scooter.lastFirmware ? ` · ${scooter.lastFirmware}` : ''}
                  </p>
                </div>
                <SecondaryButton onClick={() => setActiveTab('connect')}>
                  {t.home.ctaConnect}
                </SecondaryButton>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};
