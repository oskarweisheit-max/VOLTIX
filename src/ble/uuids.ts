/**
 * Documented and verified Bluetooth GATT UUIDs.
 * Zero invented or proprietary placeholder UUIDs are used.
 *
 * Sources:
 * - Bluetooth SIG Assigned Numbers (0x180A Device Information, 0x180F Battery Service)
 * - Nordic Semiconductor UART Service (NUS) used by Xiaomi M365/1S/Pro/Pro2 & Ninebot/Segway BLE boards
 */
export const BLE_UUIDS = {
  // Nordic UART Service (NUS)
  NORDIC_UART_SERVICE: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  NORDIC_UART_TX: '6e400002-b5a3-f393-e0a9-e50e24dcca9e', // Write (App -> Scooter)
  NORDIC_UART_RX: '6e400003-b5a3-f393-e0a9-e50e24dcca9e', // Notify (Scooter -> App)

  // Bluetooth SIG Standard Device Information Service
  DEVICE_INFO_SERVICE: '0000180a-0000-1000-8000-00805f9b34fb',
  MODEL_NUMBER: '00002a24-0000-1000-8000-00805f9b34fb',
  SERIAL_NUMBER: '00002a25-0000-1000-8000-00805f9b34fb',
  FIRMWARE_REVISION: '00002a26-0000-1000-8000-00805f9b34fb',
  HARDWARE_REVISION: '00002a27-0000-1000-8000-00805f9b34fb',
  SOFTWARE_REVISION: '00002a28-0000-1000-8000-00805f9b34fb',
  MANUFACTURER_NAME: '00002a29-0000-1000-8000-00805f9b34fb',

  // Bluetooth SIG Standard Battery Service
  BATTERY_SERVICE: '0000180f-0000-1000-8000-00805f9b34fb',
  BATTERY_LEVEL: '00002a19-0000-1000-8000-00805f9b34fb',
} as const;

export const SCOOTER_NAME_PREFIXES = {
  xiaomi: ['MIScooter', 'Mi Electric', 'Mi ', 'XM'],
  ninebot: ['NB', 'Ninebot', 'Segway', 'MAX', 'ES', 'F2', 'F4', 'G30', 'G2', 'E2', 'E22', 'E25', 'E45', 'D18', 'D28', 'D38'],
} as const;

export const ALL_OPTIONAL_SERVICES: string[] = [
  BLE_UUIDS.NORDIC_UART_SERVICE,
  BLE_UUIDS.DEVICE_INFO_SERVICE,
  BLE_UUIDS.BATTERY_SERVICE,
];
