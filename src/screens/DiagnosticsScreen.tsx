import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Save,
  Trash2,
} from 'lucide-react';
import { ERROR_CODE_CATALOG } from '../ble/profiles';
import { PrimaryButton, SecondaryButton, SectionHeader, SurfaceCard } from '../components/UiPrimitives';
import { useApp } from '../state/AppContext';
import { DiagnosticsSubTab } from '../state/types';

function downloadJsonFile(filename: string, jsonText: string): void {
  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const DiagnosticsScreen: React.FC = () => {
  const {
    ble,
    data,
    t,
    formatTemp,
    formatDistance,
    formatVoltage,
    saveDiagnosticSnapshot,
    deleteDiagnosticSnapshot,
    clearDiagnosticHistory,
  } = useApp();

  const [subTab, setSubTab] = useState<DiagnosticsSubTab>('live');
  const [snapshotNote, setSnapshotNote] = useState('');

  const isConnected = ble.status === 'connected';
  const hasErrors = ble.telemetry.errorCodes.length > 0;
  const highTemp = ble.telemetry.batteryTempC !== null && ble.telemetry.batteryTempC >= 45;
  const systemStateLabel = !isConnected
    ? t.diagnostics.statusStandby
    : hasErrors || highTemp
      ? t.diagnostics.statusWarning
      : t.diagnostics.statusOk;

  const lang = data.settings.language;

  const testMatrix =
    lang === 'en'
      ? [
          { area: 'Navigation (5-tab bottom bar)', status: 'Verified (Web)', detail: 'No reload, instant tab switch' },
          { area: 'Theme switching (Dark/Light/System)', status: 'Verified (Web)', detail: 'Persisted in localStorage' },
          { area: 'Settings & Profiles', status: 'Verified (Web)', detail: 'Units, widgets, notifications' },
          { area: 'Bluetooth LE device scan', status: 'Requires hardware', detail: 'Uses real navigator.bluetooth API' },
          { area: 'Device connection & disconnect', status: 'Requires hardware', detail: 'GATT server & disconnect listener' },
          { area: 'Battery readout (0x180F / BMS)', status: 'Requires hardware', detail: 'No simulated values' },
          { area: 'Temperature readout (BMS / ESC)', status: 'Requires hardware', detail: 'Unencrypted Xiaomi/Ninebot frames' },
          { area: 'Diagnostics & Error codes', status: 'UI verified / Hardware pending', detail: 'Official E10–E51 catalog ready' },
          { area: 'Local data persistence', status: 'Verified (Web)', detail: 'JSON export & full reset' },
          { area: 'Error handling & crypto notice', status: 'Verified (Web)', detail: 'Handles cancel/unsupported/ECDH' },
        ]
      : [
          { area: 'Navigation (5-Tab Bottom Bar)', status: 'Geprüft (Web)', detail: 'Kein Seitenreload, sofortiger Wechsel' },
          { area: 'Theme-Wechsel (Dark/Light/System)', status: 'Geprüft (Web)', detail: 'Dauerhaft in localStorage gespeichert' },
          { area: 'Einstellungen & Profile', status: 'Geprüft (Web)', detail: 'Einheiten, Dashboard-Karten, Hinweise' },
          { area: 'Bluetooth-LE-Gerätesuche', status: 'Hardware-Test ausstehend', detail: 'Echte navigator.bluetooth API' },
          { area: 'Geräteverbindung & Abbruch', status: 'Hardware-Test ausstehend', detail: 'GATT-Server & Disconnect-Listener' },
          { area: 'Batterieauslesung (0x180F / BMS)', status: 'Hardware-Test ausstehend', detail: 'Keine simulierten Werte' },
          { area: 'Temperaturauslesung (BMS / ESC)', status: 'Hardware-Test ausstehend', detail: 'Unverschlüsselte Xiaomi-/Ninebot-Frames' },
          { area: 'Diagnose & Fehlercodes', status: 'UI geprüft / Hardware offen', detail: 'Offizieller E10–E51-Katalog integriert' },
          { area: 'Lokale Datenspeicherung', status: 'Geprüft (Web)', detail: 'JSON-Export & vollständiger Reset' },
          { area: 'Fehlerbehandlung & Crypto-Hinweis', status: 'Geprüft (Web)', detail: 'Abbruch, Browser-Support & ECDH' },
        ];

  return (
    <div className="view-enter space-y-6">
      <SectionHeader title={t.diagnostics.title} subtitle={t.diagnostics.subtitle} />

      {/* Sub-navigation segmented bar */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
        {(
          [
            { id: 'live', label: t.diagnostics.tabLive },
            { id: 'history', label: t.diagnostics.tabHistory },
            { id: 'tests', label: t.diagnostics.tabTests },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[40px] whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors sm:text-sm ${
              subTab === tab.id
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* LIVE DIAGNOSTICS */}
      {subTab === 'live' && (
        <div className="space-y-6">
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.diagnostics.systemStatusLabel}</p>
                <p className="mt-1 flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                  {isConnected && !hasErrors && !highTemp ? (
                    <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  ) : hasErrors || highTemp ? (
                    <AlertTriangle className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />
                  ) : null}
                  {systemStateLabel}
                </p>
              </div>
              {isConnected && (
                <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                  Frames: {ble.telemetry.uartFramesReceived} · CRC err: {ble.telemetry.uartChecksumErrors}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-4 lg:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.home.batteryLabel}</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {ble.telemetry.batteryPercent === null ? '—' : `${ble.telemetry.batteryPercent} %`}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.home.batteryTempLabel}</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {formatTemp(ble.telemetry.batteryTempC)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.home.controllerTempLabel}</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {formatTemp(ble.telemetry.controllerTempC)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.home.voltageLabel}</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {formatVoltage(ble.telemetry.voltageV)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.home.odometerLabel}</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {formatDistance(ble.telemetry.odometerKm)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{t.home.firmwareLabel}</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {ble.telemetry.escVersion ?? ble.telemetry.bleVersion ?? '—'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4 sm:flex-row">
              <input
                type="text"
                value={snapshotNote}
                onChange={(e) => setSnapshotNote(e.target.value)}
                disabled={!isConnected}
                placeholder={lang === 'en' ? 'Optional note for snapshot…' : 'Optionale Notiz für Diagnose-Eintrag…'}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] disabled:opacity-50"
              />
              <PrimaryButton
                disabled={!isConnected}
                onClick={() => {
                  if (saveDiagnosticSnapshot(snapshotNote)) {
                    setSnapshotNote('');
                  }
                }}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {t.diagnostics.saveSnapshotBtn}
              </PrimaryButton>
            </div>
          </SurfaceCard>

          {/* Error Codes */}
          <SurfaceCard className="space-y-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.diagnostics.errorCodesTitle}</h3>
            {ble.telemetry.errorCodes.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                {isConnected ? t.diagnostics.noErrorsReported : t.common.notConnected}
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {ble.telemetry.errorCodes.map((code) => {
                  const info = ERROR_CODE_CATALOG[code];
                  return (
                    <div key={code} className="flex items-start justify-between gap-4 py-3">
                      <div>
                        <p className="font-mono-tabular text-sm font-semibold text-[var(--danger)]">E{code}</p>
                        <p className="mt-0.5 text-sm text-[var(--text-primary)]">
                          {info ? info[lang] : lang === 'en' ? 'Unknown manufacturer code' : 'Unbekannter Herstellercode'}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[var(--danger)]">
                        {info?.severity === 'warning' ? 'Hinweis' : 'Fehler'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}


      {/* DIAGNOSTIC HISTORY */}
      {subTab === 'history' && (
        <SurfaceCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t.diagnostics.diagHistoryTitle}
            </h3>
            <div className="flex items-center gap-2">
              {data.diagnosticHistory.length > 0 && (
                <>
                  <SecondaryButton
                    onClick={() =>
                      downloadJsonFile(
                        'voltix-diagnostics.json',
                        JSON.stringify(data.diagnosticHistory, null, 2)
                      )
                    }
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {t.common.exportJson}
                  </SecondaryButton>
                  <button
                    type="button"
                    onClick={clearDiagnosticHistory}
                    className="min-h-[40px] px-3 text-xs font-medium text-[var(--danger)] hover:underline"
                  >
                    {t.common.clear}
                  </button>
                </>
              )}
            </div>
          </div>

          {data.diagnosticHistory.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">{t.diagnostics.noDiagHistory}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {data.diagnosticHistory.map((snap) => (
                <div key={snap.id} className="flex flex-wrap items-start justify-between gap-4 py-3.5">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {snap.deviceName}
                      <span className="ml-2 text-xs font-normal text-[var(--text-secondary)]">
                        {new Date(snap.timestamp).toLocaleString()}
                      </span>
                    </p>
                    <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                      Akku {snap.batteryPercent ?? '—'}% · {formatTemp(snap.batteryTempC)} /{' '}
                      {formatTemp(snap.controllerTempC)} · {formatVoltage(snap.voltageV)} ·{' '}
                      {formatDistance(snap.odometerKm)}
                    </p>
                    {snap.note && <p className="text-xs text-[var(--text-primary)]">{snap.note}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDiagnosticSnapshot(snap.id)}
                    aria-label={t.common.delete}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      )}

      {/* HONEST TEST MATRIX */}
      {subTab === 'tests' && (
        <SurfaceCard className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.diagnostics.testMatrixTitle}</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.diagnostics.testMatrixNote}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                  <th className="py-2.5 pr-4 font-medium">{lang === 'en' ? 'Area' : 'Bereich'}</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium">{lang === 'en' ? 'Notes' : 'Hinweise'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {testMatrix.map((row) => (
                  <tr key={row.area}>
                    <td className="py-3 pr-4 font-medium text-[var(--text-primary)]">{row.area}</td>
                    <td className="py-3 pr-4 whitespace-nowrap text-xs text-[var(--text-secondary)]">
                      {row.status}
                    </td>
                    <td className="py-3 text-xs text-[var(--text-secondary)]">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}
    </div>
  );
};
