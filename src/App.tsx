import React from 'react';
import {
  Activity,
  Bluetooth,
  Cpu,
  Home,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { getConnectionLabel } from './components/UiPrimitives';
import { ConnectScreen } from './screens/ConnectScreen';
import { CustomizeScreen } from './screens/CustomizeScreen';
import { DiagnosticsScreen } from './screens/DiagnosticsScreen';
import { FirmwareScreen } from './screens/FirmwareScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { AppProvider, useApp } from './state/AppContext';
import { AppTab } from './state/types';

const VoltixShell: React.FC = () => {
  const { activeTab, setActiveTab, t, ble, banner, dismissBanner } = useApp();

  const navItems: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'connect', label: t.nav.connect, icon: Bluetooth },
    { id: 'customize', label: t.nav.customize, icon: SlidersHorizontal },
    { id: 'firmware', label: t.nav.firmware, icon: Cpu },
    { id: 'diagnostics', label: t.nav.diagnostics, icon: Activity },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const isConnected = ble.status === 'connected';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Compact Sticky Top Bar (52px) */}
      <header className="sticky top-0 z-30 h-[52px] border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-2xl font-bold tracking-wider text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            VOLTIX
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('connect')}
            className="inline-flex min-h-[36px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Bluetooth
              className={`h-3.5 w-3.5 ${isConnected ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`}
              aria-hidden="true"
            />
            <span className={isConnected ? 'text-[var(--text-primary)]' : undefined}>
              {getConnectionLabel(ble.status, t)}
            </span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-7">
        {banner && (
          <div
            role="status"
            className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              banner.level === 'danger'
                ? 'border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)]'
                : banner.level === 'warning'
                  ? 'border-[var(--warning)]/40 bg-[var(--warning-soft)] text-[var(--warning)]'
                  : banner.level === 'success'
                    ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <span>{banner.message}</span>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label={t.common.close}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeTab === 'home' && <HomeScreen />}
        {activeTab === 'connect' && <ConnectScreen />}
        {activeTab === 'customize' && <CustomizeScreen />}
        {activeTab === 'firmware' && <FirmwareScreen />}
        {activeTab === 'diagnostics' && <DiagnosticsScreen />}
        {activeTab === 'settings' && <SettingsScreen />}
      </main>

      {/* Fixed 6-Tab Bottom Navigation Bar (64px) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md pb-safe"
      >
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-6 items-center px-1 sm:px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 transition-colors ${
                  active
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate text-[9.5px] font-semibold tracking-tight sm:text-[11px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <VoltixShell />
    </AppProvider>
  );
}

export default App;
