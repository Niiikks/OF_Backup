const fs = require('fs');
const path = require('path');
const { app } = require('electron');
const crypto = require('crypto');

class AccountManager {
  constructor() {
    this.dataDir = path.join(app.getPath('userData'), 'accounts');
    this.dataFile = path.join(this.dataDir, 'accounts.json');
    this.accounts = [];
    this._ensureDir();
    this._load();
  }

  _ensureDir() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  _load() {
    try {
      if (fs.existsSync(this.dataFile)) {
        const raw = fs.readFileSync(this.dataFile, 'utf-8');
        this.accounts = JSON.parse(raw);
      }
    } catch (err) {
      console.error('Failed to load accounts:', err);
      this.accounts = [];
    }
  }

  _save() {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(this.accounts, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save accounts:', err);
    }
  }

  getAllAccounts() {
    return this.accounts.map((a) => ({
      ...a,
      // Never expose raw proxy credentials to renderer
      proxy: a.proxy
        ? {
            ...a.proxy,
            password: a.proxy.password ? '••••••' : '',
          }
        : null,
    }));
  }

  getAccount(id) {
    return this.accounts.find((a) => a.id === id) || null;
  }

  addAccount(data) {
    const id = crypto.randomUUID();
    const partitionId = `persist:model_${id}`;

    const account = {
      id,
      name: data.name || 'Unnamed Account',
      platform: data.platform || 'OnlyFans',
      url: data.url || 'https://onlyfans.com',
      color: data.color || this._randomColor(),
      initials: this._getInitials(data.name || 'UA'),
      partitionId,
      proxy: data.proxy || null,
      fingerprint: data.fingerprint || this._generateDefaultFingerprint(),
      createdAt: new Date().toISOString(),
      status: 'active',
    };

    this.accounts.push(account);
    this._save();

    return {
      ...account,
      proxy: account.proxy
        ? { ...account.proxy, password: account.proxy.password ? '••••••' : '' }
        : null,
    };
  }

  updateAccount(id, data) {
    const index = this.accounts.findIndex((a) => a.id === id);
    if (index === -1) return null;

    // Merge update data, preserving existing fields
    const existing = this.accounts[index];
    
    // If proxy password is masked, keep the old one
    if (data.proxy && data.proxy.password === '••••••') {
      data.proxy.password = existing.proxy?.password || '';
    }

    this.accounts[index] = {
      ...existing,
      ...data,
      id: existing.id, // prevent ID change
      partitionId: existing.partitionId, // prevent partition change
      createdAt: existing.createdAt, // prevent creation date change
    };

    this._save();
    return this.getAllAccounts().find((a) => a.id === id);
  }

  removeAccount(id) {
    const index = this.accounts.findIndex((a) => a.id === id);
    if (index === -1) return false;

    // Clean up session data directory
    const account = this.accounts[index];
    const sessionDir = path.join(app.getPath('userData'), 'Partitions', `model_${id}`);
    try {
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }
    } catch (err) {
      console.warn('Could not fully delete session directory (locked by Chromium):', sessionDir);
    }

    this.accounts.splice(index, 1);
    this._save();
    return true;
  }

  _randomColor() {
    const colors = [
      '#3467ff', '#9b6bff', '#ff8b54', '#2ad4ac', '#ff5f84',
      '#54b7ff', '#ffb954', '#7cff54', '#ff54d4', '#54ffd4',
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  _getInitials(name) {
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  _generateDefaultFingerprint() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    // ── Platform selection ──
    const platform = 'Win32'; // Default to Windows for consistency

    // ── OS-aligned vendor ──
    const vendor = platform === 'MacIntel' ? 'Apple Computer, Inc.' : 'Google Inc.';

    // ── Language ──
    const languages = [
      ['en-US', 'en'],
      ['en-GB', 'en'],
      ['de-DE', 'de'],
      ['fr-FR', 'fr'],
      ['es-ES', 'es'],
    ];
    const lang = pick(languages);

    // ── Screen ──
    const screenResolutions = [
      { width: 1536, height: 864 },
      { width: 1920, height: 1080 },
      { width: 2560, height: 1440 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1680, height: 1050 },
    ];
    const screen = screenResolutions[0]; // Default to 1536x864

    // ── Timezone ──
    const timezones = [
      'America/New_York', 'America/Los_Angeles', 'America/Chicago',
      'Europe/London', 'Europe/Berlin', 'Europe/Paris',
      'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney',
    ];

    // ── WebGL – realistic combos matched to Windows ──
    const webglProfiles = [
      { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 SUPER Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 2070 SUPER Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Ti Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (AMD)', renderer: 'ANGLE (AMD, AMD Radeon RX 580 Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (AMD)', renderer: 'ANGLE (AMD, AMD Radeon RX 5700 XT Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (Intel)', renderer: 'ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps_5_0)' },
      { vendor: 'Google Inc. (Intel)', renderer: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0)' },
    ];
    const webgl = pick(webglProfiles);

    // ── Unique identifiers ──
    const seedId = crypto.randomUUID();

    // Device name: DESKTOP-XXXXXXX
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let deviceSuffix = '';
    for (let i = 0; i < 7; i++) {
      deviceSuffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const deviceName = `DESKTOP-${deviceSuffix}`;

    // MAC address: XX-XX-XX-XX-XX-XX
    const hexDigits = '0123456789ABCDEF';
    let macAddress = '';
    for (let i = 0; i < 6; i++) {
      macAddress += hexDigits.charAt(Math.floor(Math.random() * 16));
      macAddress += hexDigits.charAt(Math.floor(Math.random() * 16));
      if (i < 5) macAddress += '-';
    }

    return {
      seedId,
      deviceName,
      macAddress,
      platform,
      vendor,
      languages: lang,
      screen,
      timezone: pick(timezones),
      hardwareConcurrency: 8,  // Default 8 cores
      deviceMemory: 8,         // Default 8 GB
      maxTouchPoints: 0,
      colorDepth: 24,
      webglVendor: webgl.vendor,
      webglRenderer: webgl.renderer,
      canvasNoise: 0.005,
    };
  }
}

module.exports = { AccountManager };
