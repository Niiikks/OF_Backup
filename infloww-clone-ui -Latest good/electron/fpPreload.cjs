/**
 * fpPreload.cjs — BrowserView preload script
 *
 * Runs in the isolated world BEFORE any web page scripts.
 * Responsibilities:
 *   1. Request the combined fingerprint + bridge script from main process
 *   2. Inject it into the main world via webFrame.executeJavaScript
 *   3. This ensures all overrides (navigator, canvas, WebGL, etc.) are
 *      in place before any detection script can read original values.
 *
 * The script received from main process includes:
 *   - FingerprintManager._buildScript()  → all API spoofing
 *   - SessionManager._buildBridgeScript() → window.zux, __proxy__, __tabId__
 *   - SessionManager._buildNavigationHookScript() → history.pushState hook
 */

const { ipcRenderer, webFrame } = require('electron');

try {
  // Synchronous IPC to get the injection payload BEFORE page loads
  const script = ipcRenderer.sendSync('get-fingerprint');
  if (script) {
    // Inject into the MAIN world (not isolated world) so it affects the page
    webFrame.executeJavaScript(script, true);
  }
} catch (e) {
  console.warn('[fpPreload] Fingerprint preload failed:', e);
}
