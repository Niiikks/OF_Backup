export interface AccountProxy {
  protocol: string;
  host: string;
  port: string;
  username: string;
  password: string;
}

export interface AccountFingerprint {
  seedId: string;
  deviceName: string;
  macAddress: string;
  platform: string;
  vendor: string;
  languages: string[];
  screen: { width: number; height: number };
  timezone: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  maxTouchPoints: number;
  colorDepth: number;
  webglVendor: string;
  webglRenderer: string;
  canvasNoise: number;
  webrtcMode?: 'forward' | 'disable' | 'real';
  geolocation?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
}

export interface Account {
  id: string;
  name: string;
  platform: string;
  url: string;
  color: string;
  initials: string;
  partitionId: string;
  proxy: AccountProxy | null;
  fingerprint: AccountFingerprint;
  createdAt: string;
  status: 'active' | 'paused' | 'error';
}

export interface SessionBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ElectronAPI {
  // Window controls
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;

  // Account management
  getAccounts: () => Promise<Account[]>;
  addAccount: (data: Partial<Account>) => Promise<Account>;
  updateAccount: (id: string, data: Partial<Account>) => Promise<Account>;
  removeAccount: (id: string) => Promise<boolean>;
  checkProxy: (proxy: AccountProxy | null) => Promise<{ ip: string; timezone: string; countryCode: string; lat: number; lon: number } | null>;

  // Session management
  createSession: (accountId: string) => Promise<{ success: boolean }>;
  showSession: (accountId: string) => Promise<{ success: boolean }>;
  hideSession: () => Promise<{ success: boolean }>;
  setSessionBounds: (bounds: SessionBounds) => Promise<{ success: boolean }>;
  navigateSession: (accountId: string, url: string) => Promise<{ success: boolean }>;
  goBack: (accountId: string) => Promise<{ success: boolean }>;
  goForward: (accountId: string) => Promise<{ success: boolean }>;
  reloadSession: (accountId: string) => Promise<{ success: boolean }>;
  getSessionUrl: (accountId: string) => Promise<string>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
