import { Language } from '../state/types';

export interface Translations {
  nav: {
    home: string;
    connect: string;
    customize: string;
    firmware: string;
    diagnostics: string;
    settings: string;
  };
  common: {
    notAvailable: string;
    notConnected: string;
    connected: string;
    connecting: string;
    scanning: string;
    disconnecting: string;
    disconnected: string;
    unsupported: string;
    adapterUnavailable: string;
    error: string;
    available: string;
    readOnly: string;
    unsupportedByModel: string;
    connectRequired: string;
    save: string;
    cancel: string;
    delete: string;
    reset: string;
    apply: string;
    create: string;
    exportJson: string;
    clear: string;
    refresh: string;
    close: string;
    confirm: string;
    noDataRecorded: string;
  };
  home: {
    heroTitleDisconnected: string;
    heroSubtitleDisconnected: string;
    ctaConnect: string;
    ctaDisconnect: string;
    ctaReadNow: string;
    batteryLabel: string;
    batteryTempLabel: string;
    controllerTempLabel: string;
    voltageLabel: string;
    firmwareLabel: string;
    odometerLabel: string;
    savedScootersTitle: string;
    noSavedScooters: string;
    noSavedScootersHint: string;
    activeProfileLabel: string;
    hardwareHonestyNotice: string;
    cryptoNotice: string;
    gattOnlyNotice: string;
    quickActionsTitle: string;
  };
  connect: {
    title: string;
    subtitle: string;
    adapterStatusLabel: string;
    checkAdapterBtn: string;
    filterLabel: string;
    filterAll: string;
    filterXiaomi: string;
    filterNinebot: string;
    scanBtn: string;
    disconnectBtn: string;
    readInfoBtn: string;
    deviceInfoTitle: string;
    vendorLabel: string;
    modelLabel: string;
    serialLabel: string;
    hardwareRevLabel: string;
    firmwareRevLabel: string;
    servicesLabel: string;
    savedTitle: string;
    logTitle: string;
    noLogs: string;
    compatibilityTitle: string;
    compatibilityText: string;
    renameLabel: string;
  };
  customize: {
    title: string;
    subtitle: string;
    unitsSection: string;
    distanceUnitLabel: string;
    tempUnitLabel: string;
    dashboardSection: string;
    dashboardHint: string;
    lightingSection: string;
    tailLightLabel: string;
    tailLightDesc: string;
    ambientLightLabel: string;
    ambientLightDesc: string;
    comfortSection: string;
    displayBrightnessLabel: string;
    displayBrightnessDesc: string;
    zeroStartTitle: string;
    zeroStartToggleLabel: string;
    zeroStartDesc: string;
    motorStartSpeedLabel: string;
    zeroStartBleSynced: string;
    zeroStartLocalFallback: string;
    openFirmwareTabBtn: string;
    profilesSection: string;
    newProfileNamePlaceholder: string;
    createProfileBtn: string;
    activeLabel: string;
    safetySectionTitle: string;
    safetySectionDesc: string;
    lockedItems: string[];
  };
  firmware: {
    title: string;
    subtitle: string;
    installedSection: string;
    customInstallerTitle: string;
    customInstallerSubtitle: string;
    selectFileBtn: string;
    dropHint: string;
    targetMcuLabel: string;
    packageDetailsTitle: string;
    fileNameLabel: string;
    fileSizeLabel: string;
    scooterModelLabel: string;
    packageVersionLabel: string;
    encryptionLabel: string;
    encryptedYes: string;
    encryptedNo: string;
    crc32Label: string;
    sha256Label: string;
    alignmentLabel: string;
    installBtn: string;
    abortBtn: string;
    resetStatusBtn: string;
    connectHint: string;
    savedPackagesTitle: string;
    noSavedPackages: string;
    warningsTitle: string;
  };
  diagnostics: {
    title: string;
    subtitle: string;
    tabLive: string;
    tabHistory: string;
    tabTests: string;
    systemStatusLabel: string;
    statusStandby: string;
    statusOk: string;
    statusWarning: string;
    errorCodesTitle: string;
    noErrorsReported: string;
    saveSnapshotBtn: string;
    snapshotSavedToast: string;
    firmwareCenterTitle: string;
    escVersionLabel: string;
    bleVersionLabel: string;
    bmsVersionLabel: string;
    manufacturerLabel: string;
    officialCheckBtn: string;
    officialCheckMsgConnected: string;
    officialCheckMsgDisconnected: string;
    officialPolicyNote: string;
    firmwareHistoryTitle: string;
    noFirmwareHistory: string;
    diagHistoryTitle: string;
    noDiagHistory: string;
    testMatrixTitle: string;
    testMatrixNote: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceSection: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    themeSystem: string;
    languageLabel: string;
    unitsSection: string;
    notificationsSection: string;
    disconnectAlertLabel: string;
    highTempAlertLabel: string;
    lowBatteryAlertLabel: string;
    bluetoothSection: string;
    defaultVendorLabel: string;
    pollingIntervalLabel: string;
    pollingManual: string;
    autoSaveDiagLabel: string;
    clearLogsBtn: string;
    savedScootersSection: string;
    privacySection: string;
    privacyText: string;
    resetAppBtn: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    appInfoSection: string;
    architectureTitle: string;
    architectureDesc: string;
    protocolRefTitle: string;
  };
}

const DE: Translations = {
  nav: {
    home: 'HOME',
    connect: 'VERBINDEN',
    customize: 'CUSTOMIZE',
    firmware: 'FIRMWARE',
    diagnostics: 'DIAGNOSE',
    settings: 'SETTINGS',
  },
  common: {
    notAvailable: 'Nicht verfügbar',
    notConnected: 'Nicht verbunden',
    connected: 'Verbunden',
    connecting: 'Verbinde…',
    scanning: 'Suche läuft…',
    disconnecting: 'Trenne…',
    disconnected: 'Getrennt',
    unsupported: 'Nicht unterstützt',
    adapterUnavailable: 'Adapter nicht bereit',
    error: 'Fehler',
    available: 'Verfügbar',
    readOnly: 'Schreibgeschützt',
    unsupportedByModel: 'Vom Modell nicht unterstützt',
    connectRequired: 'Scooter verbinden',
    save: 'Speichern',
    cancel: 'Abbrechen',
    delete: 'Löschen',
    reset: 'Zurücksetzen',
    apply: 'Anwenden',
    create: 'Erstellen',
    exportJson: 'JSON exportieren',
    clear: 'Leeren',
    refresh: 'Aktualisieren',
    close: 'Schließen',
    confirm: 'Bestätigen',
    noDataRecorded: 'Noch keine Einträge gespeichert.',
  },
  home: {
    heroTitleDisconnected: 'Kein Scooter verbunden',
    heroSubtitleDisconnected:
      'Verbinde einen kompatiblen Xiaomi-, Ninebot- oder Segway-Scooter über Bluetooth LE, um echte Messwerte auszulesen.',
    ctaConnect: 'Scooter verbinden',
    ctaDisconnect: 'Verbindung trennen',
    ctaReadNow: 'Werte aktualisieren',
    batteryLabel: 'Akkustand',
    batteryTempLabel: 'Batterietemperatur',
    controllerTempLabel: 'Controller-Temperatur',
    voltageLabel: 'Batteriespannung',
    firmwareLabel: 'Firmware-Version',
    odometerLabel: 'Kilometerstand',
    savedScootersTitle: 'Gespeicherte Scooter',
    noSavedScooters: 'Keine Scooter gespeichert',
    noSavedScootersHint: 'Nach der ersten Bluetooth-Verbindung erscheint dein Gerät hier automatisch.',
    activeProfileLabel: 'Aktives Profil',
    hardwareHonestyNotice:
      'Alle Messwerte stammen ausschließlich von echter Hardware. Es werden keine Werte simuliert.',
    cryptoNotice:
      'Keine unverschlüsselte Antwort vom UART-Service. Neuere Xiaomi-/Ninebot-Firmware nutzt herstellereigene Verschlüsselung (ECDH).',
    gattOnlyNotice:
      'Dieser Scooter stellt nur Standard-GATT-Dienste bereit; erweiterte UART-Telemetrie ist nicht verfügbar.',
    quickActionsTitle: 'Schnellzugriff',
  },
  connect: {
    title: 'Bluetooth LE',
    subtitle: 'Echte Gerätesuche mit dokumentierten Nordic-UART- und Bluetooth-SIG-UUIDs.',
    adapterStatusLabel: 'Bluetooth-Status',
    checkAdapterBtn: 'Status prüfen',
    filterLabel: 'Herstellerfilter',
    filterAll: 'Alle',
    filterXiaomi: 'Xiaomi',
    filterNinebot: 'Ninebot / Segway',
    scanBtn: 'Nach Scootern suchen',
    disconnectBtn: 'Verbindung trennen',
    readInfoBtn: 'Daten auslesen',
    deviceInfoTitle: 'Geräteinformationen',
    vendorLabel: 'Erkanntes Profil',
    modelLabel: 'Modellnummer',
    serialLabel: 'Seriennummer',
    hardwareRevLabel: 'Hardware-Revision',
    firmwareRevLabel: 'BLE-Firmware',
    servicesLabel: 'Erkannte GATT-Dienste',
    savedTitle: 'Gespeicherte Scooter',
    logTitle: 'Verbindungsprotokoll',
    noLogs: 'Noch keine Bluetooth-Ereignisse aufgezeichnet.',
    compatibilityTitle: 'Technische Hinweise zur Bluetooth-Kompatibilität',
    compatibilityText:
      'Web Bluetooth funktioniert direkt in Chrome, Edge und Opera (Android, Windows, macOS, Linux) über HTTPS. iOS Safari und Firefox unterstützen Web Bluetooth nicht. Für herstellereigene ECDH-Authentifizierung bei neueren Modellen und Hintergrund-Scans ist der native Android-Build (Kotlin / Jetpack Compose) erforderlich.',
    renameLabel: 'Bezeichnung ändern',
  },
  customize: {
    title: 'Customize',
    subtitle: 'Anzeigeoptionen, Komfortprofile und modellabhängige Hersteller-Einstellungen.',
    unitsSection: 'Einheitensystem',
    distanceUnitLabel: 'Strecke & Geschwindigkeit',
    tempUnitLabel: 'Temperatur',
    dashboardSection: 'Dashboard individuell gestalten',
    dashboardHint: 'Wähle die Karten auf der HOME-Seite und passe ihre Reihenfolge an.',
    lightingSection: 'Unterstützte Beleuchtungseinstellungen',
    tailLightLabel: 'Dauerhaftes Rücklicht',
    tailLightDesc: 'Nur über autorisierte Hersteller-Profile für unterstützte Xiaomi- und Ninebot-Modelle.',
    ambientLightLabel: 'Umgebungsbeleuchtung',
    ambientLightDesc: 'Unterstützte Ninebot-/Segway-Modelle mit integrierter Unterbodenbeleuchtung.',
    comfortSection: 'Komforteinstellungen',
    displayBrightnessLabel: 'Display-Helligkeit',
    displayBrightnessDesc: 'Vom aktuellen Standard-BLE-Protokoll nicht als schreibbares Register freigegeben.',
    zeroStartTitle: 'Zero-Start & Motorstart',
    zeroStartToggleLabel: 'Zero-Start aktivieren (0 km/h)',
    zeroStartDesc:
      'Ermöglicht das Anfahren aus dem Stand ohne Anschieben. Wird im Profil gespeichert und bei Verbindung an kompatible Controller gesendet.',
    motorStartSpeedLabel: 'Startgeschwindigkeit',
    zeroStartBleSynced: 'Zero-Start-Befehl wurde vom Controller per Bluetooth bestätigt.',
    zeroStartLocalFallback:
      'Im Profil gespeichert. Stock-Firmware akzeptiert Zero-Start oft nur über eine passende Custom Firmware (siehe FIRMWARE-Tab).',
    openFirmwareTabBtn: 'Custom Firmware öffnen',
    profilesSection: 'Persönliche Scooter-Profile',
    newProfileNamePlaceholder: 'Neuer Profilname (z. B. Alltag)',
    createProfileBtn: 'Profil speichern',
    activeLabel: 'Aktiv',
    safetySectionTitle: 'Sicherheits- und Regelungsbereich (gesperrt)',
    safetySectionDesc:
      'Folgende Hardware-Grenzen bleiben weiterhin unverändert bzw. schreibgeschützt:',
    lockedItems: [
      'Motorleistung und Strombegrenzung',
      'Maximale Geschwindigkeitsbegrenzungen',
      'Bremsverhalten und Rekuperation',
      'Sicherheitsabschaltungen',
    ],
  },
  firmware: {
    title: 'Firmware & Custom Firmware',
    subtitle: 'Installierte Versionen auslesen, CFW-Pakete (.zip / .bin) prüfen und per BLE IAP installieren.',
    installedSection: 'Installierte Firmware-Versionen',
    customInstallerTitle: 'Custom Firmware installieren',
    customInstallerSubtitle:
      'Wähle ein ScooterHacking- / DownG-ZIP-Archiv oder eine rohe .bin-Datei für ESC, BLE oder BMS.',
    selectFileBtn: 'Firmware-Datei wählen (.zip / .bin)',
    dropHint: 'Datei hierher ziehen oder auswählen',
    targetMcuLabel: 'Ziel-Steuergerät',
    packageDetailsTitle: 'Geprüftes Firmware-Paket',
    fileNameLabel: 'Dateiname',
    fileSizeLabel: 'Größe',
    scooterModelLabel: 'Modellhinweis',
    packageVersionLabel: 'Paket-Version',
    encryptionLabel: 'Dateiformat',
    encryptedYes: 'Verschlüsselt (.enc)',
    encryptedNo: 'Unverschlüsselt (.bin)',
    crc32Label: 'CRC32',
    sha256Label: 'SHA-256 (Präfix)',
    alignmentLabel: '8-Byte IAP-Ausrichtung',
    installBtn: 'Custom Firmware installieren',
    abortBtn: 'Vorgang abbrechen',
    resetStatusBtn: 'Status zurücksetzen',
    connectHint: 'Verbinde zuerst einen Scooter über VERBINDEN, um per BLE IAP (0x07–0x0A) zu flashen.',
    savedPackagesTitle: 'Geprüfte CFW-Pakete (Lokal)',
    noSavedPackages: 'Noch keine Custom-Firmware-Dateien geladen.',
    warningsTitle: 'Hinweise zur Firmware-Prüfung',
  },
  diagnostics: {
    title: 'Diagnose-Center',
    subtitle: 'Hardware-Messwerte, Fehlercodes, Verlauf und Testmatrix.',
    tabLive: 'Live-Diagnose',
    tabHistory: 'Historie',
    tabTests: 'Testmatrix',
    systemStatusLabel: 'Systemstatus',
    statusStandby: 'Bereit – kein Scooter verbunden',
    statusOk: 'Verbunden – keine Fehler gemeldet',
    statusWarning: 'Hinweise oder Fehlercodes vorhanden',
    errorCodesTitle: 'Fehlercodes',
    noErrorsReported: 'Keine aktiven Fehlercodes gemeldet.',
    saveSnapshotBtn: 'Diagnose speichern',
    snapshotSavedToast: 'Diagnose-Eintrag wurde lokal gespeichert.',
    firmwareCenterTitle: 'Firmware-Center',
    escVersionLabel: 'Controller (ESC)',
    bleVersionLabel: 'Dashboard / BLE',
    bmsVersionLabel: 'Batterie (BMS)',
    manufacturerLabel: 'Hersteller-Updatekanal',
    officialCheckBtn: 'Offizielle Updates prüfen',
    officialCheckMsgConnected:
      'VOLTIX führt keine manipulierten Firmware-Dateien aus. Bitte prüfe signierte Updates direkt über den offiziellen Herstellerkanal:',
    officialCheckMsgDisconnected:
      'Verbinde zuerst deinen Scooter, um die installierten Versionen auszulesen. Offizielle Updates erfolgen ausschließlich über Xiaomi Home oder die Segway-Ninebot App.',
    officialPolicyNote:
      'Firmware-Updates werden ausschließlich über offizielle, autorisierte und kryptografisch signierte Herstellerverfahren durchgeführt.',
    firmwareHistoryTitle: 'Versionshistorie',
    noFirmwareHistory: 'Noch keine ausgelesenen Firmware-Versionen gespeichert.',
    diagHistoryTitle: 'Diagnosehistorie',
    noDiagHistory: 'Noch keine Diagnose-Snapshots gespeichert.',
    testMatrixTitle: 'Test- und Verifizierungsstatus',
    testMatrixNote:
      'Ehrliche Übersicht: Web-Funktionen sind in dieser Umgebung ausführbar; reale Scooter-Messungen müssen mit physischer Hardware geprüft werden.',
  },
  settings: {
    title: 'Einstellungen',
    subtitle: 'Design, Sprache, Benachrichtigungen, Bluetooth und Datenschutz.',
    appearanceSection: 'Erscheinungsbild',
    themeLabel: 'Farbdesign',
    themeDark: 'Dark Mode',
    themeLight: 'Light Mode',
    themeSystem: 'Systemdesign',
    languageLabel: 'Sprache',
    unitsSection: 'Maßeinheiten',
    notificationsSection: 'Benachrichtigungen',
    disconnectAlertLabel: 'Warnung bei Verbindungsabbruch',
    highTempAlertLabel: 'Warnung bei hoher Batterietemperatur (≥ 45 °C)',
    lowBatteryAlertLabel: 'Warnung bei niedrigem Akkustand (≤ 20 %)',
    bluetoothSection: 'Bluetooth',
    defaultVendorLabel: 'Standard-Herstellerfilter',
    pollingIntervalLabel: 'Leseintervall',
    pollingManual: 'Manuell',
    autoSaveDiagLabel: 'Diagnose nach Verbindung automatisch sichern',
    clearLogsBtn: 'Protokoll leeren',
    savedScootersSection: 'Gespeicherte Scooter',
    privacySection: 'Datenschutz & Speicher',
    privacyText:
      'Alle Einstellungen, Profile, gespeicherten Scooter sowie Diagnose- und Versionshistorien werden ausschließlich lokal auf diesem Gerät gespeichert. Es erfolgt keine Übertragung an externe Server.',
    resetAppBtn: 'Alle App-Daten zurücksetzen',
    resetConfirmTitle: 'App-Daten wirklich zurücksetzen?',
    resetConfirmBody:
      'Gespeicherte Scooter, Profile, Diagnosehistorie und persönliche Einstellungen werden unwiderruflich gelöscht.',
    appInfoSection: 'App-Informationen',
    architectureTitle: 'Laufzeit- & Android-Architektur',
    architectureDesc:
      'Diese Vorschau läuft als Web-App mit echter Web Bluetooth API (Chrome/Edge/Android). Für den nativen Android-Einsatz (Kotlin, Jetpack Compose, Android BLE APIs, MVVM, Room) sind dieselben getrennten Xiaomi-/Ninebot-Profile und dokumentierten UUIDs vorgesehen.',
    protocolRefTitle: 'Dokumentierte Bluetooth-UUIDs',
  },
};

const EN: Translations = {
  nav: {
    home: 'HOME',
    connect: 'CONNECT',
    customize: 'CUSTOMIZE',
    firmware: 'FIRMWARE',
    diagnostics: 'DIAGNOSTICS',
    settings: 'SETTINGS',
  },
  common: {
    notAvailable: 'Not available',
    notConnected: 'Not connected',
    connected: 'Connected',
    connecting: 'Connecting…',
    scanning: 'Scanning…',
    disconnecting: 'Disconnecting…',
    disconnected: 'Disconnected',
    unsupported: 'Not supported',
    adapterUnavailable: 'Adapter unavailable',
    error: 'Error',
    available: 'Available',
    readOnly: 'Read-only',
    unsupportedByModel: 'Not supported by model',
    connectRequired: 'Connect scooter',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    reset: 'Reset',
    apply: 'Apply',
    create: 'Create',
    exportJson: 'Export JSON',
    clear: 'Clear',
    refresh: 'Refresh',
    close: 'Close',
    confirm: 'Confirm',
    noDataRecorded: 'No entries recorded yet.',
  },
  home: {
    heroTitleDisconnected: 'No scooter connected',
    heroSubtitleDisconnected:
      'Connect a compatible Xiaomi, Ninebot, or Segway scooter over Bluetooth LE to read real hardware telemetry.',
    ctaConnect: 'Connect scooter',
    ctaDisconnect: 'Disconnect',
    ctaReadNow: 'Refresh telemetry',
    batteryLabel: 'Battery level',
    batteryTempLabel: 'Battery temperature',
    controllerTempLabel: 'Controller temperature',
    voltageLabel: 'Battery voltage',
    firmwareLabel: 'Firmware version',
    odometerLabel: 'Odometer',
    savedScootersTitle: 'Saved scooters',
    noSavedScooters: 'No saved scooters',
    noSavedScootersHint: 'Your device will appear here automatically after the first Bluetooth connection.',
    activeProfileLabel: 'Active profile',
    hardwareHonestyNotice:
      'All measurements come exclusively from real hardware. No values are simulated.',
    cryptoNotice:
      'No unencrypted reply from the UART service. Newer Xiaomi/Ninebot firmware enforces vendor encryption (ECDH).',
    gattOnlyNotice:
      'This scooter only exposes standard GATT services; extended UART telemetry is unavailable.',
    quickActionsTitle: 'Quick access',
  },
  connect: {
    title: 'Bluetooth LE',
    subtitle: 'Real device discovery using documented Nordic UART and Bluetooth SIG UUIDs.',
    adapterStatusLabel: 'Bluetooth status',
    checkAdapterBtn: 'Check status',
    filterLabel: 'Vendor filter',
    filterAll: 'All',
    filterXiaomi: 'Xiaomi',
    filterNinebot: 'Ninebot / Segway',
    scanBtn: 'Scan for scooters',
    disconnectBtn: 'Disconnect',
    readInfoBtn: 'Read device info',
    deviceInfoTitle: 'Device information',
    vendorLabel: 'Detected profile',
    modelLabel: 'Model number',
    serialLabel: 'Serial number',
    hardwareRevLabel: 'Hardware revision',
    firmwareRevLabel: 'BLE firmware',
    servicesLabel: 'Detected GATT services',
    savedTitle: 'Saved scooters',
    logTitle: 'Connection log',
    noLogs: 'No Bluetooth events recorded yet.',
    compatibilityTitle: 'Bluetooth compatibility notes',
    compatibilityText:
      'Web Bluetooth runs natively in Chrome, Edge, and Opera (Android, Windows, macOS, Linux) over HTTPS. iOS Safari and Firefox do not support Web Bluetooth. Vendor ECDH authentication on newer scooters and background scanning require the native Android build (Kotlin / Jetpack Compose).',
    renameLabel: 'Rename device',
  },
  customize: {
    title: 'Customize',
    subtitle: 'Display preferences, personal profiles, and model-gated manufacturer settings.',
    unitsSection: 'Unit system',
    distanceUnitLabel: 'Distance & speed',
    tempUnitLabel: 'Temperature',
    dashboardSection: 'Customize dashboard',
    dashboardHint: 'Choose which cards appear on HOME and adjust their order.',
    lightingSection: 'Supported lighting settings',
    tailLightLabel: 'Always-on tail light',
    tailLightDesc: 'Available only via authorized manufacturer profiles for supported Xiaomi and Ninebot models.',
    ambientLightLabel: 'Ambient lighting',
    ambientLightDesc: 'Supported Ninebot/Segway models with built-in deck lighting.',
    comfortSection: 'Comfort settings',
    displayBrightnessLabel: 'Display brightness',
    displayBrightnessDesc: 'Not exposed as a writable register in standard read-only BLE telemetry.',
    zeroStartTitle: 'Zero-Start & Motor Start',
    zeroStartToggleLabel: 'Enable Zero-Start (0 km/h)',
    zeroStartDesc:
      'Allows throttle engagement from a standstill without kick-pushing. Saved in your profile and sent to compatible controllers when connected.',
    motorStartSpeedLabel: 'Start speed threshold',
    zeroStartBleSynced: 'Zero-Start command acknowledged by scooter controller over Bluetooth.',
    zeroStartLocalFallback:
      'Saved in profile. Stock firmware often requires Custom Firmware with Zero-Start (see FIRMWARE tab).',
    openFirmwareTabBtn: 'Open Custom Firmware',
    profilesSection: 'Personal scooter profiles',
    newProfileNamePlaceholder: 'New profile name (e.g. Commute)',
    createProfileBtn: 'Save profile',
    activeLabel: 'Active',
    safetySectionTitle: 'Safety & regulation lock',
    safetySectionDesc:
      'The following hardware limits remain locked and read-only:',
    lockedItems: [
      'Motor power and current limits',
      'Maximum speed limits',
      'Braking behavior and regenerative braking',
      'Safety cutoffs',
    ],
  },
  firmware: {
    title: 'Firmware & Custom Firmware',
    subtitle: 'Read installed versions, inspect CFW packages (.zip / .bin), and flash via BLE IAP.',
    installedSection: 'Installed firmware versions',
    customInstallerTitle: 'Install Custom Firmware',
    customInstallerSubtitle:
      'Select a ScooterHacking / DownG ZIP archive or raw .bin image for ESC, BLE, or BMS.',
    selectFileBtn: 'Choose firmware file (.zip / .bin)',
    dropHint: 'Drag and drop file here or browse',
    targetMcuLabel: 'Target controller',
    packageDetailsTitle: 'Verified firmware package',
    fileNameLabel: 'File name',
    fileSizeLabel: 'Size',
    scooterModelLabel: 'Model hint',
    packageVersionLabel: 'Package version',
    encryptionLabel: 'Format',
    encryptedYes: 'Encrypted (.enc)',
    encryptedNo: 'Unencrypted (.bin)',
    crc32Label: 'CRC32',
    sha256Label: 'SHA-256 (prefix)',
    alignmentLabel: '8-byte IAP alignment',
    installBtn: 'Install Custom Firmware',
    abortBtn: 'Abort flash',
    resetStatusBtn: 'Reset status',
    connectHint: 'Connect a scooter via CONNECT first to flash over BLE IAP (0x07–0x0A).',
    savedPackagesTitle: 'Inspected CFW packages (Local)',
    noSavedPackages: 'No custom firmware files loaded yet.',
    warningsTitle: 'Firmware inspection notes',
  },
  diagnostics: {
    title: 'Diagnostics Center',
    subtitle: 'Hardware metrics, error codes, history, and test matrix.',
    tabLive: 'Live Diagnostics',
    tabHistory: 'History',
    tabTests: 'Test Matrix',
    systemStatusLabel: 'System status',
    statusStandby: 'Standby – no scooter connected',
    statusOk: 'Connected – no faults reported',
    statusWarning: 'Warnings or error codes detected',
    errorCodesTitle: 'Error codes',
    noErrorsReported: 'No active error codes reported.',
    saveSnapshotBtn: 'Save diagnostic',
    snapshotSavedToast: 'Diagnostic snapshot saved locally.',
    firmwareCenterTitle: 'Firmware Center',
    escVersionLabel: 'Controller (ESC)',
    bleVersionLabel: 'Dashboard / BLE',
    bmsVersionLabel: 'Battery (BMS)',
    manufacturerLabel: 'Official update channel',
    officialCheckBtn: 'Check official updates',
    officialCheckMsgConnected:
      'VOLTIX never flashes modified firmware. Check signed updates directly through the official manufacturer channel:',
    officialCheckMsgDisconnected:
      'Connect your scooter first to read installed versions. Official updates are handled exclusively by Xiaomi Home or the Segway-Ninebot app.',
    officialPolicyNote:
      'Firmware updates are performed solely through official, authorized, and cryptographically signed manufacturer procedures.',
    firmwareHistoryTitle: 'Version history',
    noFirmwareHistory: 'No firmware versions read yet.',
    diagHistoryTitle: 'Diagnostic history',
    noDiagHistory: 'No diagnostic snapshots saved yet.',
    testMatrixTitle: 'Test & verification matrix',
    testMatrixNote:
      'Honest status: web features run in this environment; real scooter telemetry requires physical hardware testing.',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Appearance, language, notifications, Bluetooth, and privacy.',
    appearanceSection: 'Appearance',
    themeLabel: 'Color theme',
    themeDark: 'Dark Mode',
    themeLight: 'Light Mode',
    themeSystem: 'System',
    languageLabel: 'Language',
    unitsSection: 'Units',
    notificationsSection: 'Notifications',
    disconnectAlertLabel: 'Disconnect alert',
    highTempAlertLabel: 'High battery temperature alert (≥ 45 °C)',
    lowBatteryAlertLabel: 'Low battery alert (≤ 20 %)',
    bluetoothSection: 'Bluetooth',
    defaultVendorLabel: 'Default vendor filter',
    pollingIntervalLabel: 'Polling interval',
    pollingManual: 'Manual',
    autoSaveDiagLabel: 'Auto-save diagnostic after connect',
    clearLogsBtn: 'Clear log',
    savedScootersSection: 'Saved scooters',
    privacySection: 'Privacy & storage',
    privacyText:
      'All settings, profiles, saved scooters, and diagnostic/firmware histories are stored locally on this device. No data is transmitted to external servers.',
    resetAppBtn: 'Reset all app data',
    resetConfirmTitle: 'Reset all app data?',
    resetConfirmBody:
      'Saved scooters, profiles, diagnostic history, and preferences will be permanently deleted.',
    appInfoSection: 'App information',
    architectureTitle: 'Runtime & Android architecture',
    architectureDesc:
      'This preview runs as a web app with real Web Bluetooth API (Chrome/Edge/Android). The native Android target (Kotlin, Jetpack Compose, Android BLE APIs, MVVM, Room) mirrors the same separated Xiaomi/Ninebot profiles and documented UUIDs.',
    protocolRefTitle: 'Documented Bluetooth UUIDs',
  },
};

export function getTranslations(language: Language): Translations {
  return language === 'en' ? EN : DE;
}
