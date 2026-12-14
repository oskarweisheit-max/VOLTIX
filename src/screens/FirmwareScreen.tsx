import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bluetooth,
  CheckCircle2,
  ExternalLink,
  FileArchive,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { ParsedFirmwarePackage, parseFirmwareFile } from '../ble/firmwareParser';
import { FirmwareTargetMcu } from '../ble/protocol';
import { PrimaryButton, SecondaryButton, SectionHeader, SurfaceCard } from '../components/UiPrimitives';
import { useApp } from '../state/AppContext';

export const FirmwareScreen: React.FC = () => {
  const {
    ble,
    data,
    t,
    setActiveTab,
    flashCustomFirmware,
    abortFirmwareFlash,
    resetFlashProgress,
    saveFirmwarePackageMeta,
    deleteFirmwarePackageMeta,
    clearFirmwareHistory,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loadedPackage, setLoadedPackage] = useState<ParsedFirmwarePackage | null>(null);
  const [targetMcu, setTargetMcu] = useState<FirmwareTargetMcu>('ESC');
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [officialCheckPerformed, setOfficialCheckPerformed] = useState(false);

  const isConnected = ble.status === 'connected';
  const fp = ble.flashProgress;
  const isFlashing =
    fp.phase === 'starting' ||
    fp.phase === 'transferring' ||
    fp.phase === 'verifying' ||
    fp.phase === 'rebooting';
  const progressPercent =
    fp.totalBytes > 0 ? Math.min(100, Math.round((fp.bytesSent / fp.totalBytes) * 100)) : 0;

  const handleFile = async (file: File) => {
    setParseError(null);
    resetFlashProgress();
    try {
      const parsed = await parseFirmwareFile(file, targetMcu);
      setLoadedPackage(parsed);
      setTargetMcu(parsed.targetMcu);
      saveFirmwarePackageMeta(parsed);
    } catch (err) {
      setLoadedPackage(null);
      setParseError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className="view-enter space-y-6">
      <SectionHeader title={t.firmware.title} subtitle={t.firmware.subtitle} />

      {/* Custom Firmware Installer */}
      <SurfaceCard className="space-y-5">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {t.firmware.customInstallerTitle}
          </h3>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {t.firmware.customInstallerSubtitle}
          </p>
        </div>

        {/* File Picker / Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-6 text-center transition-colors ${
            isDragging
              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
          }`}
        >
          <Upload className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
          <p className="text-sm text-[var(--text-secondary)]">{t.firmware.dropHint}</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.bin,.enc"
            onChange={handleFileChange}
            className="hidden"
          />
          <SecondaryButton disabled={isFlashing} onClick={() => fileInputRef.current?.click()}>
            <FileArchive className="h-4 w-4" aria-hidden="true" />
            {t.firmware.selectFileBtn}
          </SecondaryButton>
        </div>

        {parseError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3.5 text-sm text-[var(--danger)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{parseError}</span>
          </div>
        )}

        {/* Inspected Firmware Package Details */}
        {loadedPackage && (
          <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.firmware.packageDetailsTitle}
                </span>
              </div>
              <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                {loadedPackage.binaryEntryName}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[var(--text-secondary)]">{t.firmware.fileNameLabel}</dt>
                <dd className="mt-0.5 truncate font-medium text-[var(--text-primary)]">
                  {loadedPackage.fileName}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">{t.firmware.fileSizeLabel}</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-[var(--text-primary)]">
                  {loadedPackage.sizeBytes.toLocaleString()} Bytes
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">{t.firmware.encryptionLabel}</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                  {loadedPackage.encrypted ? t.firmware.encryptedYes : t.firmware.encryptedNo}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">{t.firmware.crc32Label}</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-[var(--text-primary)]">
                  0x{loadedPackage.crc32Hex}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">{t.firmware.sha256Label}</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-[var(--text-primary)]">
                  {loadedPackage.sha256Short}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">{t.firmware.alignmentLabel}</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                  {loadedPackage.isEightByteAligned ? 'OK (8B)' : 'Unaligned'}
                </dd>
              </div>
              {loadedPackage.scooterHint && (
                <div>
                  <dt className="text-[var(--text-secondary)]">{t.firmware.scooterModelLabel}</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {loadedPackage.scooterHint}
                  </dd>
                </div>
              )}
              {loadedPackage.versionLabel && (
                <div>
                  <dt className="text-[var(--text-secondary)]">{t.firmware.packageVersionLabel}</dt>
                  <dd className="font-mono-tabular mt-0.5 font-medium text-[var(--text-primary)]">
                    {loadedPackage.versionLabel}
                  </dd>
                </div>
              )}
            </dl>

            {loadedPackage.warnings.length > 0 && (
              <div className="space-y-1 rounded-lg border border-[var(--warning)]/30 bg-[var(--warning-soft)] p-3 text-xs text-[var(--warning)]">
                <p className="font-semibold">{t.firmware.warningsTitle}</p>
                {loadedPackage.warnings.map((w) => (
                  <p key={w}>· {w}</p>
                ))}
              </div>
            )}

            {/* Target MCU Selector */}
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                {t.firmware.targetMcuLabel}
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-surface)] p-1">
                {(['ESC', 'BLE', 'BMS'] as const).map((mcu) => (
                  <button
                    key={mcu}
                    type="button"
                    disabled={isFlashing}
                    onClick={() => setTargetMcu(mcu)}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      targetMcu === mcu
                        ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mcu}
                  </button>
                ))}
              </div>
            </div>

            {/* Flash Action & Progress */}
            {fp.phase !== 'idle' && (
              <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      fp.phase === 'failed' || fp.phase === 'aborted'
                        ? 'font-medium text-[var(--danger)]'
                        : fp.phase === 'completed'
                          ? 'font-medium text-[var(--accent)]'
                          : 'font-medium text-[var(--text-primary)]'
                    }
                  >
                    {fp.message}
                  </span>
                  <span className="font-mono-tabular text-[var(--text-secondary)]">
                    {progressPercent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className={`h-full transition-all duration-150 ${
                      fp.phase === 'failed' || fp.phase === 'aborted'
                        ? 'bg-[var(--danger)]'
                        : 'bg-[var(--accent)]'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!isConnected ? (
                <PrimaryButton fullWidth onClick={() => setActiveTab('connect')}>
                  <Bluetooth className="h-4 w-4" aria-hidden="true" />
                  {t.home.ctaConnect}
                </PrimaryButton>
              ) : isFlashing ? (
                <SecondaryButton danger fullWidth onClick={abortFirmwareFlash}>
                  {t.firmware.abortBtn}
                </SecondaryButton>
              ) : (
                <>
                  <PrimaryButton
                    onClick={() => void flashCustomFirmware(loadedPackage, targetMcu)}
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {t.firmware.installBtn}
                  </PrimaryButton>
                  {fp.phase !== 'idle' && (
                    <SecondaryButton onClick={resetFlashProgress}>
                      {t.firmware.resetStatusBtn}
                    </SecondaryButton>
                  )}
                </>
              )}
            </div>

            {!isConnected && (
              <p className="text-xs text-[var(--text-secondary)]">{t.firmware.connectHint}</p>
            )}
          </div>
        )}
      </SurfaceCard>

      {/* Installed Versions + Official Update Check */}
      <SurfaceCard className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {t.firmware.installedSection}
          </h3>
          <ShieldCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">{t.diagnostics.escVersionLabel}</p>
            <p className="font-mono-tabular mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
              {ble.telemetry.escVersion ?? '—'}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">{t.diagnostics.bleVersionLabel}</p>
            <p className="font-mono-tabular mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
              {ble.telemetry.bleVersion ?? ble.deviceInfo?.firmwareRevision ?? '—'}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">{t.diagnostics.bmsVersionLabel}</p>
            <p className="font-mono-tabular mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
              {ble.telemetry.bmsVersion ?? '—'}
            </p>
          </div>
        </div>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[var(--text-secondary)]">{t.diagnostics.manufacturerLabel}</span>
            <span className="font-medium text-[var(--text-primary)]">
              {isConnected ? ble.profile.capabilities.officialUpdateChannel : 'Xiaomi Home / Segway-Ninebot'}
            </span>
          </div>

          <SecondaryButton onClick={() => setOfficialCheckPerformed(true)}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {t.diagnostics.officialCheckBtn}
          </SecondaryButton>

          {officialCheckPerformed && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-sm text-[var(--text-primary)]">
              <p>
                {isConnected
                  ? t.diagnostics.officialCheckMsgConnected
                  : t.diagnostics.officialCheckMsgDisconnected}
              </p>
              {isConnected && ble.profile.capabilities.officialUpdateUrl && (
                <a
                  href={ble.profile.capabilities.officialUpdateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  {ble.profile.capabilities.officialUpdateChannel}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </SurfaceCard>

      {/* Saved Inspected Packages & Firmware History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SurfaceCard className="space-y-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t.firmware.savedPackagesTitle}
          </h3>
          {data.customFirmwarePackages.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">{t.firmware.noSavedPackages}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {data.customFirmwarePackages.map((pkg) => (
                <div key={pkg.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--text-primary)]">{pkg.fileName}</p>
                    <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                      {pkg.targetMcu} · {pkg.sizeBytes.toLocaleString()} B · CRC 0x{pkg.crc32Hex}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFirmwarePackageMeta(pkg.id)}
                    aria-label={t.common.delete}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t.diagnostics.firmwareHistoryTitle}
            </h3>
            {data.firmwareHistory.length > 0 && (
              <button
                type="button"
                onClick={clearFirmwareHistory}
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {t.common.clear}
              </button>
            )}
          </div>

          {data.firmwareHistory.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">{t.diagnostics.noFirmwareHistory}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {data.firmwareHistory.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">
                      {item.deviceName}
                      {item.source === 'flashed' && item.packageName ? ` · ${item.packageName}` : ''}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <p className="font-mono-tabular text-xs text-[var(--text-primary)]">
                    ESC {item.escVersion ?? '—'} · BLE {item.bleVersion ?? '—'} · BMS {item.bmsVersion ?? '—'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
};
