import React from 'react';
import { BleConnectionStatus } from '../ble/bluetoothManager';
import { Translations } from '../i18n/translations';

export const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({
  title,
  subtitle,
  action,
}) => (
  <div className="flex items-start justify-between gap-4">
    <div className="min-w-0">
      <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const SurfaceCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 ${className}`}
  >
    {children}
  </div>
);

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { fullWidth?: boolean }
> = ({ children, className = '', fullWidth = false, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${
      fullWidth ? 'w-full' : ''
    } ${className}`}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { fullWidth?: boolean; danger?: boolean }
> = ({ children, className = '', fullWidth = false, danger = false, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${
      danger
        ? 'border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)] hover:bg-[var(--danger)]/20'
        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]/40'
    } ${fullWidth ? 'w-full' : ''} ${className}`}
  >
    {children}
  </button>
);

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
}> = ({ checked, onChange, disabled = false, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
      checked ? 'bg-[var(--accent)]' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 rounded-full transition-transform duration-150 ${
        checked
          ? 'translate-x-6 bg-[var(--accent-fg)]'
          : 'translate-x-1 bg-[var(--text-secondary)]'
      }`}
    />
  </button>
);

export function getConnectionLabel(status: BleConnectionStatus, t: Translations): string {
  switch (status) {
    case 'connected':
      return t.common.connected;
    case 'connecting':
      return t.common.connecting;
    case 'scanning':
      return t.common.scanning;
    case 'disconnecting':
      return t.common.disconnecting;
    case 'unsupported':
      return t.common.unsupported;
    case 'adapter_unavailable':
      return t.common.adapterUnavailable;
    case 'error':
      return t.common.error;
    default:
      return t.common.disconnected;
  }
}

export const BatteryGauge: React.FC<{
  percent: number | null;
  statusLabel: string;
  label: string;
}> = ({ percent, statusLabel, label }) => {
  const radius = 64;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const clamped = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={stroke}
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={percent === null ? 'var(--border-subtle)' : percent <= 20 ? 'var(--danger)' : 'var(--accent)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-5xl font-bold leading-none tracking-tight text-[var(--text-primary)] tabular-nums">
          {percent === null ? '—' : `${percent}%`}
        </span>
        <span className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
          {percent === null ? statusLabel : label}
        </span>
      </div>
    </div>
  );
};
