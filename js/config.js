// General application settings.

export const CONFIG = {
  // Foot map style:
  //   'filled'  = filled slate-blue zones, names shown on touch (current, interface style C)
  //   'outline' = thin outline, dotted zones, names of the large zones written
  //   'system'  = zones coloured by body system
  mapStyle: 'filled',
  // Browser storage keys. Do not change: existing data would be lost.
  storageKey: 'reflexo-data',                    // encrypted data (current)
  legacyEncryptedKey: 'carnet-soins-v2',         // encrypted data, before the code was translated (moved on next save)
  legacyPlainKey: 'carnet-soins-v1',             // old unencrypted format (migrated, then deleted, when the password is created)
  // Security
  lockMinutes: 5,                                // automatic lock after this long without use
  minPasswordLength: 12,                         // minimum length of a NEW password (existing ones stay valid)
  // Backup to Cloudflare R2, through the site's worker (same address as the site).
  backupUrl: '/api/backup',
  autoBackupDelay: 3000,                         // ms after the last save
  // Date format.
  locale: 'fr-CH',
  // Number of recent clients on the home screen.
  recentClients: 3,
  // Minimum area (in drawing units) for a zone name to be written on the map.
  zoneLabelMinArea: 1700,
};

// Sensitivity level colours (0 = none, 1 = slight, 2 = moderate, 3 = strong).
export const SENSITIVITY = {
  colors: ['', '#ED93B1', '#D4537E', '#72243E'],
  outline: '#4B1528',
};

// TCM point colours on the drawings.
// Idle: discreet slate blue; active (selected or worked): pink, like sensitivity.
export const POINT = { color: 'var(--point-idle)', activeColor: '#D4537E' };
