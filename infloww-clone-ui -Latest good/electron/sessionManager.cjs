const { BrowserView, session } = require('electron');
const { FingerprintManager } = require('./fingerprintManager.cjs');
const https = require('https');
const http = require('http');
const crypto = require('crypto');

/**
 * SessionManager — Anti-detect grade session/view orchestration.
 *
 * Architecture:
 *   1. Strict partition isolation:  persist:model_[accountId]
 *   2. CDP-level hardware masking BEFORE first navigation
 *   3. Proxy applied at session level with silent auth
 *   4. WebRTC disable_non_proxied_udp enforced per-session
 *   5. Per-profile persistent fingerprint (never changes for a given account)
 *   6. Navigation hook for history.pushState (injected via CDP)
 *   7. Infloww-style preload bridge (window.zux, __proxy__, token, tabId)
 */
class SessionManager {
  constructor() {
    this.sessions = new Map(); // accountId -> { view, session, account, tabId }
    this.activeAccountId = null;
    this.currentBounds = null;
    this.fingerprintManager = new FingerprintManager();
    this._localProxies = [];

    const { ipcMain } = require('electron');

    // ── Synchronous IPC: fpPreload requests the fingerprint + bridge script ──
    ipcMain.on('get-fingerprint', (event) => {
      const { webContents } = require('electron');
      const senderContents = webContents.fromId(event.sender.id);
      const senderSession = senderContents ? senderContents.session : null;

      for (const [accountId, data] of this.sessions.entries()) {
        if ((senderSession && data.session === senderSession) || data.view.webContents.id === event.sender.id) {
          // Build the combined injection payload: fingerprint + bridge
          const fpScript = this.fingerprintManager._buildScript(data.account.fingerprint);
          const bridgeScript = this._buildBridgeScript(data);
          event.returnValue = fpScript + '\n' + bridgeScript;
          return;
        }
      }
      event.returnValue = '';
    });
  }

  // ═══════════════════════════════════════════════════════════
  // Session lifecycle
  // ═══════════════════════════════════════════════════════════

  async createSession(account, mainWindow) {
    console.log('[SessionManager] createSession started for:', account.id);
    if (this.sessions.has(account.id)) {
      this.showSession(account.id, mainWindow);
      return;
    }

    // ────────────────────────────────────────
    // 1. STRICT SESSION PARTITIONING
    //    Uses persist:model_[id] for full isolation of
    //    Cookies, LocalStorage, IndexedDB, Cache, etc.
    // ────────────────────────────────────────
    const partitionName = `persist:model_${account.id}`;
    const ses = session.fromPartition(partitionName, { cache: true });

    // ────────────────────────────────────────
    // 2. PROXY STEALTH — session-level proxy + silent auth
    // ────────────────────────────────────────
    if (account.proxy && account.proxy.host) {
      console.log('[SessionManager] Configuring proxy...');
      const proxyUrl = await this._buildProxyUrl(account.proxy);
      console.log('[SessionManager] Setting proxy to:', proxyUrl);
      await ses.setProxy({ proxyRules: proxyUrl });

      // Silent proxy auth at session level (non-SOCKS)
      const isSocks = (account.proxy.protocol || 'http').toLowerCase().startsWith('socks');
      if (!isSocks && account.proxy.username && account.proxy.password) {
        ses.on('login', (event, _wc, _details, authInfo, callback) => {
          if (authInfo.isProxy) {
            event.preventDefault();
            callback(account.proxy.username, account.proxy.password);
          }
        });
      }
    }

    // ────────────────────────────────────────
    // 3. IP-BASED SYNC (timezone, geo, language)
    // ────────────────────────────────────────
    try {
      console.log('[SessionManager] Resolving IP based sync...');
      const ipData = await this._resolveIpInfo(account.proxy, ses);
      if (ipData) {
        account.fingerprint = account.fingerprint || {};
        if (ipData.timezone) account.fingerprint.timezone = ipData.timezone;
        if (ipData.countryCode) account.fingerprint.languages = this._countryToLanguage(ipData.countryCode);
        if (ipData.lat !== undefined && ipData.lon !== undefined) {
          account.fingerprint.geolocation = {
            latitude: ipData.lat,
            longitude: ipData.lon,
            accuracy: 50 + Math.floor(Math.random() * 100),
          };
        }
        if (ipData.ip) {
          account.fingerprint._resolvedProxyIp = ipData.ip;
        }
      }
    } catch (err) {
      console.warn('[SessionManager] IP sync failed, using defaults:', err.message);
    }

    // ────────────────────────────────────────
    // 4. WebRTC — Allow natural mode (forward), CDP handles the IP spoofing
    // ────────────────────────────────────────
    try {
      if (ses.webrtc && typeof ses.webrtc.setIPHandlingPolicy === 'function') {
        ses.webrtc.setIPHandlingPolicy('default_public_interface_only');
      } else if (typeof ses.setWebRTCIPHandlingPolicy === 'function') {
        ses.setWebRTCIPHandlingPolicy('default_public_interface_only');
      }
    } catch (err) {}

    // ────────────────────────────────────────
    // 5. HARDWARE MASKING — User-Agent set at session level
    //    before any page loads, so HTTP headers match
    // ────────────────────────────────────────
    const ua = this._buildUserAgent(account.fingerprint);
    ses.setUserAgent(ua);

    // Accept-Language header aligned with fingerprint
    const fpLangs = account.fingerprint?.languages || ['en-US', 'en'];
    const acceptLang = fpLangs.map((l, i) => i === 0 ? l : `${l};q=${(1 - i * 0.1).toFixed(1)}`).join(',');
    try {
      ses.webRequest.onBeforeSendHeaders({ urls: ['*://*/*'] }, (details, callback) => {
        details.requestHeaders['Accept-Language'] = acceptLang;
        callback({ requestHeaders: details.requestHeaders });
      });
    } catch (e) {}

    // Port scan protection
    ses.webRequest.onBeforeRequest({ urls: ['*://127.0.0.1:*/*', '*://localhost:*/*', '*://0.0.0.0:*/*'] }, (details, callback) => {
      try {
        const urlObj = new URL(details.url);
        const port = parseInt(urlObj.port);
        if (port >= 9222 && port <= 9300) {
          return callback({ cancel: true });
        }
      } catch (e) {}
      callback({ cancel: false });
    });

    // ────────────────────────────────────────
    // 6. CREATE BROWSERVIEW with isolated session
    // ────────────────────────────────────────
    console.log('[SessionManager] Creating BrowserView...');
    const view = new BrowserView({
      webPreferences: {
        session: ses,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
        allowRunningInsecureContent: false,
        preload: require('path').join(__dirname, 'fpPreload.cjs'),
      },
    });

    // Generate a unique tabId for this session (Infloww-style)
    const tabId = crypto.randomUUID();

    // ────────────────────────────────────────
    // SECURE BROWSERVIEW FROM GARBAGE COLLECTION
    // If not stored globally before 'await', V8 GC destroys it,
    // closing the CDP target and crashing Electron.
    // ────────────────────────────────────────
    this.sessions.set(account.id, { view, session: ses, account, url: null, tabId });

    // ATTACH TO WINDOW IMMEDIATELY! 
    // Sending Page/Emulation CDP commands to an unattached BrowserView causes C++ renderer crashes 
    // because the RenderWidgetHost is not fully initialized.
    this.showSession(account.id, mainWindow);

    const fpScreen = account.fingerprint?.screen || { width: 1536, height: 864 };
    const fpDpr = account.fingerprint?.devicePixelRatio || 1.25;

    // ────────────────────────────────────────
    // 7. CDP-LEVEL HARDWARE MASKING
    // ────────────────────────────────────────
    const cdpTimeout = (ms, promise) => {
      return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('CDP Timeout')), ms))
      ]);
    };

    // Build  combined script: fingerprint spoofing + bridge + navigation hook
    const fpForScript = Object.assign({}, account.fingerprint || {}, { _resolvedAgent: ua });
    const fpScript = this.fingerprintManager._buildScript(fpForScript);
    const bridgeScript = this._buildBridgeScript({
      account,
      tabId,
      session: ses,
    });
    const navHookScript = this._buildNavigationHookScript();
    const combinedScript = fpScript + '\n' + bridgeScript + '\n' + navHookScript;

    try {
      // Safely wake up the renderer process. We don't care if it gets aborted.
      await view.webContents.loadURL('data:text/html,<html></html>').catch(() => {});

      console.log('[SessionManager] Attaching CDP...');
      view.webContents.debugger.attach('1.3');

      // Enable Page domain before interacting with it to prevent crashes
      await cdpTimeout(3000, view.webContents.debugger.sendCommand('Page.enable'));

      // Inject BEFORE any page script runs on every navigation
      console.log('[SessionManager] Sending Page.addScriptToEvaluateOnNewDocument...');
      await cdpTimeout(3000, view.webContents.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument', {
        source: combinedScript,
      }));

    } catch (err) {
      console.warn('[SessionManager] CDP attach/page failed:', err.message);
      // Fallback: inject on each navigation
      view.webContents.on('did-commit-navigation', (e, navUrl, isMainFrame) => {
        if (isMainFrame && !view.webContents.isDestroyed()) {
          view.webContents.executeJavaScript(combinedScript, true).catch(() => {});
        }
      });
    }

    // Always attempt hardware emulation even if Page domain timed out
    try {
      if (view.webContents.isDestroyed()) return;
      if (view.webContents.debugger.isAttached()) {
        // Screen/DPR emulation via CDP
        console.log('[SessionManager] Sending Emulation.setDeviceMetricsOverride...');
        await cdpTimeout(3000, view.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
          width: 0,
          height: 0,
          deviceScaleFactor: fpDpr,
          mobile: false,
          screenWidth: fpScreen.width,
          screenHeight: fpScreen.height,
        })).catch((e) => console.warn('CDP Metric Override error:', e.message));

        // Timezone emulation via CDP
        if (account.fingerprint?.timezone) {
          console.log('[SessionManager] Sending Emulation.setTimezoneOverride...');
          await cdpTimeout(3000, view.webContents.debugger.sendCommand('Emulation.setTimezoneOverride', {
            timezoneId: account.fingerprint.timezone
          })).catch((e) => console.warn('CDP Timezone error:', e.message));
        }

        // Hardware concurrency via CDP (Chromium 93+)
        if (account.fingerprint?.hardwareConcurrency) {
          await cdpTimeout(3000, view.webContents.debugger.sendCommand('Emulation.setHardwareConcurrencyOverride', {
            hardwareConcurrency: account.fingerprint.hardwareConcurrency
          })).catch((e) => console.warn('CDP Concurrency error:', e.message));
        }

        // User-Agent override via CDP (ensures navigator.userAgent matches)
        await cdpTimeout(3000, view.webContents.debugger.sendCommand('Emulation.setUserAgentOverride', {
          userAgent: ua,
          platform: account.fingerprint?.platform || 'Win32',
          acceptLanguage: acceptLang,
        })).catch((e) => console.warn('CDP UA error:', e.message));

        // Enable network domain for request interception
        await cdpTimeout(3000, view.webContents.debugger.sendCommand('Network.enable', {}))
          .catch((e) => console.warn('CDP Network enable error:', e.message));
      }
    } catch (e) {
      console.warn('CDP Emulation commands failed:', e.message);
    }

    try {
      if (view.webContents.isDestroyed()) return;
      // Register listener BEFORE autoAttach so we don't miss attachedToTarget events
      view.webContents.debugger.on('message', (event, method, params) => {
        if (method === 'Target.attachedToTarget' && !view.webContents.isDestroyed()) {
          const { sessionId, targetInfo } = params;
          if (['worker', 'service_worker', 'shared_worker'].includes(targetInfo.type)) {
            // With flatten:true, inject directly using sessionId parameter
            // Worker is paused (waitForDebuggerOnStart:true) so script runs BEFORE worker code
            view.webContents.debugger.sendCommand('Runtime.enable', {}, sessionId)
              .then(() => {
                return view.webContents.debugger.sendCommand('Runtime.evaluate', {
                  expression: combinedScript
                }, sessionId);
              })
              .then(() => {
                // Resume worker AFTER injection is complete
                return view.webContents.debugger.sendCommand('Runtime.runIfWaitingForDebugger', {}, sessionId);
              })
              .catch((e) => {
                console.warn('[CDP Worker Inject Error]', e.message);
                // If evaluate fails, still resume the worker
                view.webContents.debugger.sendCommand('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => {});
              });
          } else {
            // Non-worker targets (iframes etc.) — just resume
            view.webContents.debugger.sendCommand('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => {});
          }
        }
      });

      // Apply to Workers via autoAttach — waitForDebuggerOnStart ensures injection BEFORE execution
      await view.webContents.debugger.sendCommand('Target.setAutoAttach', {
        autoAttach: true,
        waitForDebuggerOnStart: true,
        flatten: true,
      }).catch((e) => console.warn('CDP Target.setAutoAttach error:', e.message));

      // Also inject into any EXISTING workers that were already running
      try {
        const targets = await view.webContents.debugger.sendCommand('Target.getTargets', {});
        if (targets && targets.targetInfos) {
          for (const target of targets.targetInfos) {
            if (['worker', 'service_worker', 'shared_worker'].includes(target.type)) {
              try {
                const attached = await view.webContents.debugger.sendCommand('Target.attachToTarget', {
                  targetId: target.targetId,
                  flatten: true,
                });
                if (attached && attached.sessionId) {
                  await view.webContents.debugger.sendCommand('Runtime.enable', {}, attached.sessionId).catch(() => {});
                  await view.webContents.debugger.sendCommand('Runtime.evaluate', {
                    expression: combinedScript
                  }, attached.sessionId).catch(() => {});
                }
              } catch (ae) {}
            }
          }
        }
      } catch (te) {}

      console.log('[SessionManager] CDP commands dispatched and awaited.');

    } catch (err) {
      console.warn('[SessionManager] CDP attach failed:', err.message);
      // Fallback: inject on each navigation
      view.webContents.on('did-commit-navigation', (e, url, isMainFrame) => {
        if (isMainFrame) {
          const fpScript = this.fingerprintManager._buildScript(account.fingerprint);
          const bridgeScript = this._buildBridgeScript({ account, tabId, session: ses });
          const navHookScript = this._buildNavigationHookScript();
          view.webContents.executeJavaScript(fpScript + '\n' + bridgeScript + '\n' + navHookScript, true).catch(() => {});
        }
      });
    }

    // (Proxy auth is robustly handled via ses.on('login') above)

    // Open links in the same view
    view.webContents.setWindowOpenHandler(({ url }) => {
      view.webContents.loadURL(url);
      return { action: 'deny' };
    });

    // ────────────────────────────────────────
    // 8. SAVE SESSION & NAVIGATE
    // ────────────────────────────────────────
    console.log('[SessionManager] Saving session reference...');

    const urlToLoad = account.url || 'https://onlyfans.com';
    console.log('[SessionManager] Calling loadURL:', urlToLoad);
    try {
      if (!view.webContents.isDestroyed()) {
        view.webContents.loadURL(urlToLoad);
      }
    } catch (e) {
      console.warn('[SessionManager] Navigation failed:', e.message);
    }

    console.log('[SessionManager] createSession completed!');
  }

  // ═══════════════════════════════════════════════════════════
  // View management
  // ═══════════════════════════════════════════════════════════

  showSession(accountId, mainWindow) {
    if (!mainWindow) return;
    if (!this.sessions.has(accountId)) return;

    this.hideAllSessions(mainWindow);

    const { view } = this.sessions.get(accountId);
    this.activeAccountId = accountId;

    mainWindow.addBrowserView(view);

    if (this.currentBounds) {
      view.setBounds({
        x: Math.round(this.currentBounds.x),
        y: Math.round(this.currentBounds.y),
        width: Math.round(this.currentBounds.width),
        height: Math.round(this.currentBounds.height),
      });
      view.setAutoResize({ width: true, height: true });
    } else {
      // Set default bounds to prevent 0x0 size which causes CDP attachment to deadlock in newer Chromium
      view.setBounds({ x: 0, y: 0, width: 1024, height: 768 });
      view.setAutoResize({ width: true, height: true });
    }
  }

  hideAllSessions(mainWindow) {
    if (!mainWindow) return;

    const views = mainWindow.getBrowserViews();
    for (const view of views) {
      mainWindow.removeBrowserView(view);
    }
    this.activeAccountId = null;
  }

  updateBounds(bounds, mainWindow) {
    this.currentBounds = bounds;

    if (this.activeAccountId && mainWindow) {
      const sessionData = this.sessions.get(this.activeAccountId);
      if (sessionData) {
        sessionData.view.setBounds({
          x: Math.round(bounds.x),
          y: Math.round(bounds.y),
          width: Math.round(bounds.width),
          height: Math.round(bounds.height),
        });
      }
    }
  }

  navigateTo(accountId, url) {
    const sessionData = this.sessions.get(accountId);
    if (sessionData) {
      sessionData.view.webContents.loadURL(url);
    }
  }

  goBack(accountId) {
    const sessionData = this.sessions.get(accountId);
    if (sessionData && sessionData.view.webContents.canGoBack()) {
      sessionData.view.webContents.goBack();
    }
  }

  goForward(accountId) {
    const sessionData = this.sessions.get(accountId);
    if (sessionData && sessionData.view.webContents.canGoForward()) {
      sessionData.view.webContents.goForward();
    }
  }

  reload(accountId) {
    const sessionData = this.sessions.get(accountId);
    if (sessionData) {
      sessionData.view.webContents.reload();
    }
  }

  getCurrentUrl(accountId) {
    const sessionData = this.sessions.get(accountId);
    if (sessionData) {
      return sessionData.view.webContents.getURL();
    }
    return '';
  }

  destroySession(accountId) {
    const sessionData = this.sessions.get(accountId);
    if (sessionData) {
      // Detach debugger gracefully
      try {
        if (sessionData.view.webContents.debugger.isAttached()) {
          sessionData.view.webContents.debugger.detach();
        }
      } catch (e) {}
      sessionData.view.webContents.close();
      this.sessions.delete(accountId);
      if (this.activeAccountId === accountId) {
        this.activeAccountId = null;
      }
    }
  }

  // ═══════════════════════════════════════════════════════════
  // Token Injection (Infloww-style)
  // ═══════════════════════════════════════════════════════════

  injectToken(accountId, bcTokenSha) {
    const sessionData = this.sessions.get(accountId);
    if (!sessionData) return;

    // Inject the token into the view's localStorage
    const script = `
      try {
        localStorage.setItem('bcTokenSha', ${JSON.stringify(bcTokenSha)});
        console.log('[TokenInjection] bcTokenSha set successfully');
      } catch(e) {
        console.warn('[TokenInjection] Failed to set bcTokenSha:', e);
      }
    `;
    sessionData.view.webContents.executeJavaScript(script, true).catch(() => {});
  }

  // ═══════════════════════════════════════════════════════════
  // Proxy credential lookup (for global app.on('login') handler)
  // ═══════════════════════════════════════════════════════════

  getProxyCredentials(webContents) {
    for (const [, data] of this.sessions.entries()) {
      if (data.view.webContents === webContents ||
          data.view.webContents.id === webContents.id) {
        const proxy = data.account.proxy;
        if (proxy && proxy.username && proxy.password) {
          return { username: proxy.username, password: proxy.password };
        }
      }
    }
    return null;
  }

  // ═══════════════════════════════════════════════════════════
  // Bridge Script Builder (Infloww-style of-base.js logic)
  // Exposes: window.zux, window.__proxy__, sessionStorage.__tabId__
  // ═══════════════════════════════════════════════════════════

  _buildBridgeScript(sessionData) {
    const account = sessionData.account;
    const tabId = sessionData.tabId || '';
    const proxy = account.proxy;

    // Build __proxy__ string: scheme:host:port:username:password
    let proxyString = '';
    if (proxy && proxy.host) {
      const scheme = (proxy.protocol || 'http').toLowerCase();
      const host = proxy.host;
      const port = proxy.port || '';
      const user = proxy.username || '';
      const pass = proxy.password || '';
      proxyString = `${scheme}:${host}:${port}:${user}:${pass}`;
    }

    const esc = (s) => (s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');

    return `
      (function() {
        'use strict';

        // ── Infloww-style preload bridge ──

        // 1. window.__proxy__ — proxy string in format scheme:host:port:user:pass
        try {
          Object.defineProperty(window, '__proxy__', {
            value: '${esc(proxyString)}',
            writable: false,
            configurable: false,
            enumerable: false,
          });
        } catch(e) {}

        // 2. window.zux — global bridge object (Infloww of-base.js compatible)
        try {
          const zux = {
            accountId: '${esc(account.id)}',
            profileName: '${esc(account.name)}',
            platform: '${esc(account.platform || 'OnlyFans')}',
            tabId: '${esc(tabId)}',
            proxyIp: '${esc(account.fingerprint?._resolvedProxyIp || '')}',
            timezone: '${esc(account.fingerprint?.timezone || '')}',
            seedId: '${esc(account.fingerprint?.seedId || '')}',
            // IPC-style methods (noop in renderer, but structure matches)
            emit: function(event, data) {
              try {
                window.postMessage({ type: 'zux:' + event, data: data }, '*');
              } catch(e) {}
            },
            log: function(msg) {
              console.log('[zux]', msg);
            },
          };

          Object.defineProperty(window, 'zux', {
            value: Object.freeze(zux),
            writable: false,
            configurable: false,
            enumerable: false,
          });
        } catch(e) {}

        // 3. sessionStorage.__tabId__ — session-consistent tab identifier
        try {
          sessionStorage.setItem('__tabId__', '${esc(tabId)}');
        } catch(e) {}

        // 4. Token injection placeholder (bcTokenSha will be set dynamically via IPC)
        // localStorage.getItem('bcTokenSha') will return the value after injection

        console.log('[Bridge] Infloww-style bridge injected (tabId: ${esc(tabId)})');
      })();
    `;
  }

  // ═══════════════════════════════════════════════════════════
  // Navigation Hook Script
  // Intercepts history.pushState / replaceState for SPA navigation
  // on OnlyFans (reduces Cloudflare fingerprint frequency)
  // ═══════════════════════════════════════════════════════════

  _buildNavigationHookScript() {
    return `
      (function() {
        'use strict';

        // ── Hook history.pushState to handle SPA navigation ──
        // OnlyFans uses pushState for internal navigation;
        // intercepting it reduces full page reloads and therefore
        // reduces Cloudflare fingerprinting frequency.

        const origPushState = history.pushState;
        const origReplaceState = history.replaceState;

        function onNavChange(method, url) {
          // Emit a custom event so other scripts can react to SPA navigation
          try {
            const navEvent = new CustomEvent('spa:navigate', {
              detail: {
                method: method,
                url: url || location.href,
                timestamp: Date.now(),
              }
            });
            window.dispatchEvent(navEvent);
          } catch(e) {}
        }

        history.pushState = function(state, title, url) {
          const result = origPushState.call(this, state, title, url);
          onNavChange('pushState', url);
          return result;
        };

        history.replaceState = function(state, title, url) {
          const result = origReplaceState.call(this, state, title, url);
          onNavChange('replaceState', url);
          return result;
        };

        // Also listen for popstate (back/forward)
        window.addEventListener('popstate', function(event) {
          onNavChange('popstate', location.href);
        });

        console.log('[NavHook] history.pushState/replaceState hooked for SPA navigation');
      })();
    `;
  }

  // ═══════════════════════════════════════════════════════════
  // Private helpers
  // ═══════════════════════════════════════════════════════════

  async _buildProxyUrl(proxy) {
    if (!proxy || !proxy.host) return '';
    const protocol = (proxy.protocol || 'http').toLowerCase();
    const port = proxy.port ? `:${proxy.port}` : '';
    
    // For SOCKS with authentication, we must start a local forwarder because Chromium
    // doesn't natively support SOCKS authentication.
    if (protocol.startsWith('socks') && proxy.username && proxy.password) {
      return await this._startLocalSocksForwarder(proxy);
    }
    
    return `${protocol}://${proxy.host}${port}`;
  }

  _startLocalSocksForwarder(proxy) {
    const http = require('http');
    const { SocksClient } = require('socks');

    return new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        // Handle normal proxy requests (HTTP)
        const parts = new URL(req.url);
        const options = {
          proxy: {
            host: proxy.host,
            port: parseInt(proxy.port) || 1080,
            type: (proxy.protocol || '').includes('4') ? 4 : 5,
            userId: proxy.username,
            password: proxy.password
          },
          command: 'connect',
          destination: {
            host: parts.hostname || parts.host,
            port: parseInt(parts.port) || 80
          }
        };

        SocksClient.createConnection(options, (err, info) => {
          if (err) {
            console.error('[LocalProxy] SOCKS connection failed (HTTP GET):', err.message);
            res.writeHead(500);
            return res.end();
          }
          const proxyReq = http.request({
            createConnection: () => info.socket,
            method: req.method,
            path: parts.pathname + parts.search,
            headers: req.headers
          }, (proxyRes) => {
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res);
          });
          req.pipe(proxyReq);
          proxyReq.on('error', (e) => { 
            console.error('[LocalProxy] HTTP request error:', e.message);
            res.writeHead(500); res.end(); 
          });
        });
      });

      // Handle CONNECT for HTTPS
      server.on('connect', (req, clientSocket, head) => {
        const [host, portStr] = req.url.split(':');
        const options = {
          proxy: {
            host: proxy.host,
            port: parseInt(proxy.port) || 1080,
            type: (proxy.protocol || '').includes('4') ? 4 : 5,
            userId: proxy.username,
            password: proxy.password
          },
          command: 'connect',
          destination: {
            host: host,
            port: parseInt(portStr) || 443
          }
        };

        SocksClient.createConnection(options, (err, info) => {
          if (err) {
            console.error(`[LocalProxy] SOCKS connection failed (CONNECT ${host}:${portStr}):`, err.message);
            clientSocket.end(`HTTP/1.1 500 Internal Server Error\r\n\r\n`);
            return;
          }
          clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
          info.socket.write(head);
          info.socket.pipe(clientSocket);
          clientSocket.pipe(info.socket);
          info.socket.on('error', (e) => {
            console.error('[LocalProxy] SOCKS Socket error:', e.message);
            clientSocket.destroy();
          });
          clientSocket.on('error', (e) => {
            console.error('[LocalProxy] Client Socket error:', e.message);
            info.socket.destroy();
          });
        });
      });

      server.on('error', (e) => {
        console.error('[LocalProxy] Server error:', e.message);
        reject(e);
      });
      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        console.log(`[LocalProxy] Started local SOCKS forwarder on port ${port} for proxy ${proxy.host}:${proxy.port}`);
        resolve(`http://127.0.0.1:${port}`);
      });
      
      this._localProxies.push(server);
    });
  }

  /**
   * Build a User-Agent string aligned with the actual Chromium version
   * Persistent: given the same fingerprint, always produces the same UA.
   */
  _buildUserAgent(fingerprint) {
    const { app } = require('electron');
    // Use the already-stripped UA to extract Chrome version
    const defaultUA = app.userAgentFallback || '';
    const chromeMatch = defaultUA.match(/Chrome\/([\d.]+)/);
    const realChromeVersion = chromeMatch ? chromeMatch[1] : '134.0.0.0';

    if (!fingerprint) {
      return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${realChromeVersion} Safari/537.36`;
    }

    const platform = fingerprint.platform || 'Win32';
    let osString = 'Windows NT 10.0; Win64; x64';

    if (platform === 'MacIntel') {
      osString = 'Macintosh; Intel Mac OS X 10_15_7';
    } else if (platform.includes('Linux')) {
      osString = 'X11; Linux x86_64';
    }

    // Build clean Chrome UA — NO Electron markers
    return `Mozilla/5.0 (${osString}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${realChromeVersion} Safari/537.36`;
  }

  /**
   * Fetch a URL via plain HTTP.
   */
  _httpGet(urlStr, proxy, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
      const http = require('http');
      const reqUrl = new URL(urlStr);
      let options;

      if (proxy && proxy.host) {
        options = {
          hostname: proxy.host,
          port: parseInt(proxy.port) || 8080,
          path: urlStr,
          method: 'GET',
          headers: { Host: reqUrl.hostname },
          timeout: timeoutMs,
        };
        if (proxy.username && proxy.password) {
          const auth = Buffer.from(`${proxy.username}:${proxy.password}`).toString('base64');
          options.headers['Proxy-Authorization'] = `Basic ${auth}`;
        }
      } else {
        options = {
          hostname: reqUrl.hostname,
          port: reqUrl.port || 80,
          path: reqUrl.pathname + reqUrl.search,
          method: 'GET',
          timeout: timeoutMs,
        };
      }

      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        reject(new Error('Timeout'));
      }, timeoutMs);

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          clearTimeout(timer);
          if (!timedOut) resolve({ statusCode: res.statusCode, data });
        });
      });

      req.on('error', (err) => {
        clearTimeout(timer);
        if (!timedOut) reject(err);
      });

      req.on('timeout', () => {
        clearTimeout(timer);
        if (!timedOut) {
          timedOut = true;
          req.destroy();
          reject(new Error('Timeout'));
        }
      });

      req.end();
    });
  }

  /**
   * Fetch via Electron's net module (SOCKS-aware).
   */
  _netFetch(urlStr, ses, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
      const { net } = require('electron');
      const request = net.request({
        url: urlStr,
        session: ses,
        useSessionCookies: false,
      });

      let data = '';
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        request.abort();
        reject(new Error('Timeout'));
      }, timeoutMs);

      request.on('response', (response) => {
        response.on('data', (chunk) => { data += chunk.toString(); });
        response.on('end', () => {
          clearTimeout(timer);
          if (!timedOut) resolve({ statusCode: response.statusCode, data });
        });
      });

      request.on('error', (err) => {
        clearTimeout(timer);
        if (!timedOut) reject(err);
      });

      request.end();
    });
  }

  /**
   * Resolve IP for timezone/geo/language sync.
   */
  async _resolveIpInfo(proxy, ses) {
    const isSocks = proxy && proxy.host && (proxy.protocol || 'http').toLowerCase().startsWith('socks');

    const doFetch = async (url) => {
      if (isSocks && ses) {
        return this._netFetch(url, ses);
      } else {
        return this._httpGet(url, proxy);
      }
    };

    // Attempt 1: ip-api.com
    try {
      const res = await doFetch('http://ip-api.com/json/?fields=status,countryCode,timezone,lat,lon,query');
      if (res.statusCode === 200) {
        const json = JSON.parse(res.data);
        if (json.status === 'success' && json.timezone) {
          return {
            ip: json.query,
            timezone: json.timezone,
            countryCode: json.countryCode,
            lat: json.lat,
            lon: json.lon
          };
        }
      }
    } catch (e) {
      console.warn('[SessionManager] Primary IP lookup (ip-api) failed:', e.message);
    }

    // Attempt 2: IP2Location fallback
    try {
      const res = await doFetch('http://api.ip2location.io/?format=json');
      if (res.statusCode === 200) {
        const json = JSON.parse(res.data);
        if (json.ip && json.time_zone) {
          let tzStr = 'UTC';
          if (json.time_zone.includes(':')) {
            const sign = json.time_zone[0];
            const hours = parseInt(json.time_zone.slice(1,3), 10);
            const etcSign = sign === '+' ? '-' : '+';
            tzStr = hours === 0 ? 'UTC' : `Etc/GMT${etcSign}${hours}`;
          }
          return {
            ip: json.ip,
            timezone: tzStr,
            countryCode: json.country_code,
            lat: json.latitude || 0,
            lon: json.longitude || 0
          };
        }
      }
    } catch (e) {
      console.warn('[SessionManager] Secondary IP lookup (ip2location) failed:', e.message);
    }

    return null;
  }

  /**
   * Map ISO country code to browser language array.
   */
  _countryToLanguage(countryCode) {
    const map = {
      US: ['en-US', 'en'], GB: ['en-GB', 'en'], CA: ['en-CA', 'en'],
      AU: ['en-AU', 'en'], DE: ['de-DE', 'de'], AT: ['de-AT', 'de'],
      CH: ['de-CH', 'de'], FR: ['fr-FR', 'fr'], ES: ['es-ES', 'es'],
      MX: ['es-MX', 'es'], AR: ['es-AR', 'es'], IT: ['it-IT', 'it'],
      PT: ['pt-PT', 'pt'], BR: ['pt-BR', 'pt'], NL: ['nl-NL', 'nl'],
      BE: ['nl-BE', 'nl'], PL: ['pl-PL', 'pl'], RU: ['ru-RU', 'ru'],
      UA: ['uk-UA', 'uk'], JP: ['ja-JP', 'ja'], KR: ['ko-KR', 'ko'],
      CN: ['zh-CN', 'zh'], TW: ['zh-TW', 'zh'], HK: ['zh-HK', 'zh'],
      IN: ['hi-IN', 'hi', 'en'], TR: ['tr-TR', 'tr'], SE: ['sv-SE', 'sv'],
      NO: ['nb-NO', 'nb'], DK: ['da-DK', 'da'], FI: ['fi-FI', 'fi'],
      CZ: ['cs-CZ', 'cs'], RO: ['ro-RO', 'ro'], HU: ['hu-HU', 'hu'],
      GR: ['el-GR', 'el'], TH: ['th-TH', 'th'], VN: ['vi-VN', 'vi'],
      ID: ['id-ID', 'id'], MY: ['ms-MY', 'ms'], PH: ['fil-PH', 'fil', 'en'],
      SA: ['ar-SA', 'ar'], AE: ['ar-AE', 'ar'], EG: ['ar-EG', 'ar'],
      IL: ['he-IL', 'he'], ZA: ['en-ZA', 'en'], NZ: ['en-NZ', 'en'],
      IE: ['en-IE', 'en'], SG: ['en-SG', 'en'], CO: ['es-CO', 'es'],
      CL: ['es-CL', 'es'], PE: ['es-PE', 'es'], GE: ['ka-GE', 'ka'],
    };
    return map[countryCode] || ['en-US', 'en'];
  }
}

module.exports = { SessionManager };
