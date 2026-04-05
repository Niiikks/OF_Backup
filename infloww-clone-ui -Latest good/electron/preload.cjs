const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  closeWindow: () => ipcRenderer.send('window:close'),

  // Account management
  getAccounts: () => ipcRenderer.invoke('accounts:getAll'),
  addAccount: (data) => ipcRenderer.invoke('accounts:add', data),
  updateAccount: (id, data) => ipcRenderer.invoke('accounts:update', id, data),
  removeAccount: (id) => ipcRenderer.invoke('accounts:remove', id),
  checkProxy: (proxy) => ipcRenderer.invoke('accounts:checkProxy', proxy),

  // Session management
  createSession: (accountId) => ipcRenderer.invoke('session:create', accountId),
  showSession: (accountId) => ipcRenderer.invoke('session:show', accountId),
  hideSession: () => ipcRenderer.invoke('session:hide'),
  setSessionBounds: (bounds) => ipcRenderer.invoke('session:setBounds', bounds),
  navigateSession: (accountId, url) => ipcRenderer.invoke('session:navigate', accountId, url),
  goBack: (accountId) => ipcRenderer.invoke('session:goBack', accountId),
  goForward: (accountId) => ipcRenderer.invoke('session:goForward', accountId),
  reloadSession: (accountId) => ipcRenderer.invoke('session:reload', accountId),
  getSessionUrl: (accountId) => ipcRenderer.invoke('session:getUrl', accountId),

  // Token injection (Infloww-style)
  injectToken: (accountId, bcTokenSha) => ipcRenderer.invoke('session:injectToken', accountId, bcTokenSha),
});
