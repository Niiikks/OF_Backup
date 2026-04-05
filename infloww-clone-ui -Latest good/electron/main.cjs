const { app, BrowserWindow, ipcMain, session, BrowserView, Menu } = require('electron');
const path = require('path');
const { AccountManager } = require('./accountManager.cjs');
const { SessionManager } = require('./sessionManager.cjs');

let mainWindow = null;
let accountManager = null;
let sessionManager = null;

const isDev = !app.isPackaged;

// ═══════════════════════════════════════════════════════════
// Chromium command-line switches — BEFORE app.ready
// ═══════════════════════════════════════════════════════════

// Fix disk cache "Access is denied" errors across multiple partitioned sessions
app.commandLine.appendSwitch('disable-gpu-disk-cache');
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
app.commandLine.appendSwitch('disk-cache-size', '0');

// Disable default apps and first run dialogs
app.commandLine.appendSwitch('disable-default-apps');
app.commandLine.appendSwitch('no-first-run');

// Anti-detection: hide automation flags from Blink
app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
    icon: path.join(__dirname, '..', 'public', 'favicon.svg'),
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Restore the basic application menu for Edit shortcuts (Copy, Paste, Undo)
  // Without this, Ctrl+V, Ctrl+C, Ctrl+A will not work in the renderer on Windows/macOS.
  const template = [
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' }
      ]
    }
  ];
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function setupIPC() {
  // ─── Window Controls ───
  ipcMain.on('window:minimize', () => {
    mainWindow?.minimize();
  });

  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });

  ipcMain.on('window:close', () => {
    mainWindow?.close();
  });

  // ─── Utilities ───
  ipcMain.handle('accounts:checkProxy', async (_event, proxy) => {
    // For SOCKS proxies, we need a temporary session to use Electron's net module
    let tempSes = null;
    if (proxy && proxy.host && (proxy.protocol || 'http').toLowerCase().startsWith('socks')) {
      const { session } = require('electron');
      tempSes = session.fromPartition(`temp-proxy-check-${Date.now()}`);
      const proxyUrl = await sessionManager._buildProxyUrl(proxy);
      await tempSes.setProxy({ proxyRules: proxyUrl });
    }
    return sessionManager._resolveIpInfo(proxy, tempSes);
  });

  // ─── Account Management ───
  ipcMain.handle('accounts:getAll', async () => {
    return accountManager.getAllAccounts();
  });

  ipcMain.handle('accounts:add', async (_event, accountData) => {
    const account = accountManager.addAccount(accountData);
    return account;
  });

  ipcMain.handle('accounts:update', async (_event, id, accountData) => {
    return accountManager.updateAccount(id, accountData);
  });

  ipcMain.handle('accounts:remove', async (_event, id) => {
    sessionManager.destroySession(id);
    return accountManager.removeAccount(id);
  });

  // ─── Session / BrowserView Management ───
  ipcMain.handle('session:create', async (_event, accountId) => {
    const account = accountManager.getAccount(accountId);
    if (!account) throw new Error('Account not found');
    await sessionManager.createSession(account, mainWindow);
    return { success: true };
  });

  ipcMain.handle('session:show', async (_event, accountId) => {
    sessionManager.showSession(accountId, mainWindow);
    return { success: true };
  });

  ipcMain.handle('session:hide', async () => {
    sessionManager.hideAllSessions(mainWindow);
    return { success: true };
  });

  ipcMain.handle('session:setBounds', async (_event, bounds) => {
    sessionManager.updateBounds(bounds, mainWindow);
    return { success: true };
  });

  ipcMain.handle('session:navigate', async (_event, accountId, url) => {
    sessionManager.navigateTo(accountId, url);
    return { success: true };
  });

  ipcMain.handle('session:goBack', async (_event, accountId) => {
    sessionManager.goBack(accountId);
    return { success: true };
  });

  ipcMain.handle('session:goForward', async (_event, accountId) => {
    sessionManager.goForward(accountId);
    return { success: true };
  });

  ipcMain.handle('session:reload', async (_event, accountId) => {
    sessionManager.reload(accountId);
    return { success: true };
  });

  ipcMain.handle('session:getUrl', async (_event, accountId) => {
    return sessionManager.getCurrentUrl(accountId);
  });

  // ─── Token Injection (Infloww-style) ───
  ipcMain.handle('session:injectToken', async (_event, accountId, bcTokenSha) => {
    sessionManager.injectToken(accountId, bcTokenSha);
    return { success: true };
  });
}

// ═══════════════════════════════════════════════════════════
// Global proxy auth handler — catches ALL partition sessions
// This silences any credential pop-ups across all views.
// ═══════════════════════════════════════════════════════════
app.on('login', (event, webContents, authenticationResponseDetails, authInfo, callback) => {
  if (authInfo.isProxy && sessionManager) {
    // Find the account whose session matches this webContents
    const creds = sessionManager.getProxyCredentials(webContents);
    if (creds) {
      event.preventDefault();
      callback(creds.username, creds.password);
      return;
    }
  }
  // If no match, let default behavior occur
});

app.whenReady().then(async () => {
  // Strip Electron/version markers from the global default UA
  const rawUA = app.userAgentFallback || '';
  app.userAgentFallback = rawUA
    .replace(/\s*Electron\/[\d.]+\s*/g, ' ')
    .replace(/\s*infloww-clone-ui\/[\d.]+\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  accountManager = new AccountManager();
  sessionManager = new SessionManager();
  
  createMainWindow();
  setupIPC();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
