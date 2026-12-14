import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Cpu, Lock, Plus, Trash2, Zap } from 'lucide-react';
import { ScooterVendor } from '../ble/profiles';
import { PrimaryButton, SecondaryButton, SectionHeader, SurfaceCard, ToggleSwitch } from '../components/UiPrimitives';
import { useApp } from '../state/AppContext';
import { DashboardWidgetId } from '../state/types';

export const CustomizeScreen: React.FC = () => {
  const {
    ble,
    data,
    t,
    setActiveTab,
    setDistanceUnit,
    setTempUnit,
    toggleWidgetVisibility,
    moveWidgetOrder,
    createProfile,
    applyProfile,
    deleteProfile,
    updateProfileToggle,
    setZeroStart,
  } = useApp();

  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileVendor, setNewProfileVendor] = useState<ScooterVendor | 'all'>('all');
  const [zeroStartStatusNote, setZeroStartStatusNote] = useState<string | null>(null);

  const isConnected = ble.status === 'connected';
  const activeProfile = data.profiles.find((p) => p.id === data.settings.activeProfileId) ?? data.profiles[0];

  const widgetLabels: Record<DashboardWidgetId, string> = {
    batteryPercent: t.home.batteryLabel,
    batteryTemp: t.home.batteryTempLabel,
    controllerTemp: t.home.controllerTempLabel,
    voltage: t.home.voltageLabel,
    firmware: t.home.firmwareLabel,
    odometer: t.home.odometerLabel,
  };

  const canTailLight = isConnected && ble.profile.capabilities.supportsTailLightAlwaysOn;
  const canAmbientLight = isConnected && ble.profile.capabilities.supportsAmbientLight;

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    createProfile(newProfileName, newProfileVendor);
    setNewProfileName('');
  };

  return (
    <div className="view-enter space-y-6">
      <SectionHeader title={t.customize.title} subtitle={t.customize.subtitle} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Units */}
        <SurfaceCard className="space-y-5 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.customize.unitsSection}</h3>

          <div className="space-y-2">
            <p className="text-xs text-[var(--text-secondary)]">{t.customize.distanceUnitLabel}</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
              <button
                type="button"
                onClick={() => setDistanceUnit('km')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  data.settings.distanceUnit === 'km'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                km / km/h
              </button>
              <button
                type="button"
                onClick={() => setDistanceUnit('mi')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  data.settings.distanceUnit === 'mi'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                mi / mph
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[var(--text-secondary)]">{t.customize.tempUnitLabel}</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
              <button
                type="button"
                onClick={() => setTempUnit('C')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  data.settings.tempUnit === 'C'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Celsius (°C)
              </button>
              <button
                type="button"
                onClick={() => setTempUnit('F')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  data.settings.tempUnit === 'F'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Fahrenheit (°F)
              </button>
            </div>
          </div>
        </SurfaceCard>

        {/* Dashboard Customization */}
        <SurfaceCard className="space-y-4 lg:col-span-7">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.customize.dashboardSection}</h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.customize.dashboardHint}</p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {data.settings.dashboardOrder.map((id, idx) => {
              const visible = data.settings.visibleWidgets.includes(id);
              return (
                <div key={id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex flex-col gap-0.5 sm:flex-row">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveWidgetOrder(id, 'up')}
                        aria-label={`${widgetLabels[id]} nach oben`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === data.settings.dashboardOrder.length - 1}
                        onClick={() => moveWidgetOrder(id, 'down')}
                        aria-label={`${widgetLabels[id]} nach unten`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {widgetLabels[id]}
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={visible}
                    onChange={() => toggleWidgetVisibility(id)}
                    label={widgetLabels[id]}
                  />
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </div>

      {/* Model-Gated Lighting & Comfort */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.customize.lightingSection}</h3>
            <span className="text-xs text-[var(--text-secondary)]">
              {isConnected ? ble.profile.brandLabel : t.common.connectRequired}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            <div className="flex items-start justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)]">{t.customize.tailLightLabel}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.customize.tailLightDesc}</p>
                <p className="mt-1 text-xs font-medium text-[var(--warning)]">
                  {!isConnected
                    ? t.common.connectRequired
                    : canTailLight
                      ? `${t.common.readOnly} · Profile preference`
                      : t.common.unsupportedByModel}
                </p>
              </div>
              <ToggleSwitch
                checked={Boolean(activeProfile?.tailLightAlwaysOn)}
                disabled={!canTailLight || !activeProfile}
                onChange={(val) => activeProfile && updateProfileToggle(activeProfile.id, 'tailLightAlwaysOn', val)}
                label={t.customize.tailLightLabel}
              />
            </div>

            <div className="flex items-start justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)]">{t.customize.ambientLightLabel}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.customize.ambientLightDesc}</p>
                <p className="mt-1 text-xs font-medium text-[var(--warning)]">
                  {!isConnected
                    ? t.common.connectRequired
                    : canAmbientLight
                      ? `${t.common.readOnly} · Profile preference`
                      : t.common.unsupportedByModel}
                </p>
              </div>
              <ToggleSwitch
                checked={Boolean(activeProfile?.ambientLightEnabled)}
                disabled={!canAmbientLight || !activeProfile}
                onChange={(val) => activeProfile && updateProfileToggle(activeProfile.id, 'ambientLightEnabled', val)}
                label={t.customize.ambientLightLabel}
              />
            </div>
          </div>
        </SurfaceCard>

        {/* Zero-Start & Motor Start */}
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.customize.zeroStartTitle}</h3>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[var(--accent)]">
              {activeProfile?.zeroStartEnabled ? '0 km/h' : `${activeProfile?.motorStartSpeedKmh ?? 5} km/h`}
            </span>
          </div>

          <div className="flex items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {t.customize.zeroStartToggleLabel}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t.customize.zeroStartDesc}
              </p>
            </div>
            <ToggleSwitch
              checked={Boolean(activeProfile?.zeroStartEnabled)}
              onChange={async (val) => {
                const outcome = await setZeroStart(val, val ? 0 : 5);
                if (isConnected) {
                  setZeroStartStatusNote(
                    outcome === 'acked' ? t.customize.zeroStartBleSynced : t.customize.zeroStartLocalFallback
                  );
                } else {
                  setZeroStartStatusNote(null);
                }
              }}
              label={t.customize.zeroStartToggleLabel}
            />
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            <p className="text-xs text-[var(--text-secondary)]">{t.customize.motorStartSpeedLabel}</p>
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
              {[0, 2, 3, 5].map((spd) => {
                const isSelected = activeProfile?.zeroStartEnabled
                  ? spd === 0
                  : (activeProfile?.motorStartSpeedKmh ?? 5) === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={async () => {
                      const outcome = await setZeroStart(spd === 0, spd);
                      if (isConnected) {
                        setZeroStartStatusNote(
                          outcome === 'acked'
                            ? t.customize.zeroStartBleSynced
                            : t.customize.zeroStartLocalFallback
                        );
                      } else {
                        setZeroStartStatusNote(null);
                      }
                    }}
                    className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {spd} km/h
                  </button>
                );
              })}
            </div>
          </div>

          {zeroStartStatusNote && (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-secondary)]">
              {zeroStartStatusNote}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
            <span className="text-xs text-[var(--text-secondary)]">{t.customize.displayBrightnessLabel}: {t.common.unsupportedByModel}</span>
            <SecondaryButton onClick={() => setActiveTab('firmware')}>
              <Cpu className="h-4 w-4" aria-hidden="true" />
              {t.customize.openFirmwareTabBtn}
            </SecondaryButton>
          </div>
        </SurfaceCard>
      </div>

      {/* Personal Profiles */}
      <SurfaceCard className="space-y-5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.customize.profilesSection}</h3>

        <form onSubmit={handleCreateProfile} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            placeholder={t.customize.newProfileNamePlaceholder}
            className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
          />
          <select
            value={newProfileVendor}
            onChange={(e) => setNewProfileVendor(e.target.value as ScooterVendor | 'all')}
            aria-label={t.connect.filterLabel}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
          >
            <option value="all">{t.connect.filterAll}</option>
            <option value="xiaomi">Xiaomi</option>
            <option value="ninebot">Ninebot / Segway</option>
          </select>
          <PrimaryButton type="submit" disabled={!newProfileName.trim()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.customize.createProfileBtn}
          </PrimaryButton>
        </form>

        <div className="divide-y divide-[var(--border-subtle)]">
          {data.profiles.map((prof) => {
            const isActive = prof.id === data.settings.activeProfileId;
            return (
              <div key={prof.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {prof.name}
                    {isActive && (
                      <span className="ml-2 text-xs font-medium text-[var(--accent)]">
                        · {t.customize.activeLabel}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {prof.vendor === 'all'
                      ? t.connect.filterAll
                      : prof.vendor === 'xiaomi'
                        ? 'Xiaomi'
                        : 'Ninebot / Segway'}
                    {' · '}
                    {prof.distanceUnit}
                    {' · '}°{prof.tempUnit}
                    {' · '}
                    {prof.visibleWidgets.length} cards
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => applyProfile(prof.id)}
                      className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      {t.common.apply}
                    </button>
                  )}
                  {data.profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteProfile(prof.id)}
                      aria-label={t.common.delete}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SurfaceCard>

      {/* Safety Boundaries */}
      <SurfaceCard className="space-y-3">
        <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
          <Lock className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          <h3 className="text-sm font-semibold">{t.customize.safetySectionTitle}</h3>
        </div>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t.customize.safetySectionDesc}</p>
        <ul className="grid grid-cols-1 gap-1.5 pt-1 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
          {t.customize.lockedItems.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span aria-hidden="true">—</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </SurfaceCard>
    </div>
  );
};
