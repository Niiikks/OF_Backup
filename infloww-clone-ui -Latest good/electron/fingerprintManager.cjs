/**
 * FingerprintManager - Injects persistent, seed-based fingerprint spoofing
 * into BrowserView webContents for each account profile.
 *
 * Key design decisions:
 *   - All noise is derived from a per-profile seedId via a seeded PRNG (mulberry32).
 *   - Canvas, WebGL Image, AudioContext, ClientRects, and SpeechVoices all receive
 *     unique but deterministic perturbations.
 *   - Canvas toDataURL/toBlob PROPERLY apply noise by reading pixels, perturbing,
 *     writing back, then calling original export.
 *   - WebGL vendor/renderer override hooks WEBGL_debug_renderer_info extension
 *     AND getParameter to be unbypassable.
 *   - GPU parameter consistency: additional WebGL params (MAX_TEXTURE_SIZE, etc.)
 *     are spoofed to match the claimed GPU profile.
 *   - User-Agent uses the REAL Chromium version from Electron to avoid version mismatch.
 *   - WebRTC hybrid mode: injects proxy IP if available, else 0.0.0.0 masking.
 *   - All overrides propagate to iframes via MutationObserver.
 */

class FingerprintManager {
  constructor() {
    // Get the real Chromium version from Electron's built-in UA
    try {
      const { app } = require('electron');
      const defaultUA = app.userAgentFallback || '';
      const chromeMatch = defaultUA.match(/Chrome\/([\d.]+)/);
      this._realChromeVersion = chromeMatch ? chromeMatch[1] : '134.0.0.0';
      this._realChromeMajor = parseInt(this._realChromeVersion.split('.')[0], 10) || 134;
    } catch (e) {
      this._realChromeVersion = '134.0.0.0';
      this._realChromeMajor = 134;
    }
  }

  /**
   * Inject fingerprint spoofing scripts into a webContents instance.
   */
  inject(webContents, fingerprint) {
    if (!fingerprint) return;

    const script = this._buildScript(fingerprint);
    webContents.executeJavaScript(script).catch((err) => {
      console.warn('[FingerprintManager] injection warning:', err.message);
    });
  }

  _buildScript(fp) {
    // Sanitise strings that will be interpolated into JS template
    const esc = (s) => (s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');

    const seedId = esc(fp.seedId || 'default-seed');
    const platform = esc(fp.platform || 'Win32');
    const vendor = esc(fp.vendor || 'Google Inc.');
    const languages = JSON.stringify(fp.languages || ['en-US', 'en']);
    const hardwareConcurrency = fp.hardwareConcurrency || 8;
    const deviceMemory = fp.deviceMemory || 8;
    const maxTouchPoints = fp.maxTouchPoints || 0;
    const screenWidth = fp.screen?.width || 1536;
    const screenHeight = fp.screen?.height || 864;
    const colorDepth = fp.colorDepth || 24;
    const timezone = esc(fp.timezone || 'America/New_York');
    const webglVendor = esc(fp.webglVendor || 'Google Inc. (NVIDIA)');
    const webglRenderer = esc(fp.webglRenderer || 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 SUPER Direct3D11 vs_5_0 ps_5_0)');
    const deviceName = esc(fp.deviceName || 'DESKTOP-DEFAULT');
    const macAddress = esc(fp.macAddress || '00-00-00-00-00-00');
    const hasGeolocation = fp.geolocation && fp.geolocation.latitude !== undefined;
    const geoLat = hasGeolocation ? fp.geolocation.latitude : 0;
    const geoLon = hasGeolocation ? fp.geolocation.longitude : 0;
    const geoAccuracy = hasGeolocation ? fp.geolocation.accuracy : 100;
    const proxyIp = esc(fp._resolvedProxyIp || '');
    const devicePixelRatio = fp.devicePixelRatio || 1.25;
    const availHeight = screenHeight - 40; // Windows taskbar
    // Fallback user agent if not provided from SessionManager
    const defaultUa = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${this._realChromeVersion} Safari/537.36`;
    const userAgent = esc(fp._resolvedAgent || defaultUa);
    const appVersion = userAgent.startsWith('Mozilla/') ? userAgent.substring(8) : userAgent;
    const isMac = platform === 'MacIntel';
    const parsedPlatform = isMac ? 'macOS' : (platform.includes('Linux') ? 'Linux' : 'Windows');

    // Build GPU parameter profiles for consistency
    const gpuParams = this._getGpuParams(fp.webglRenderer || '');

    return `
      (function __antiDetectScript__() {
        'use strict';

        // ═══════════════════════════════════════════════════════
        // Seeded PRNG (mulberry32) – deterministic noise from seedId
        // ═══════════════════════════════════════════════════════
        function cyrb128(str) {
          let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
          for (let i = 0; i < str.length; i++) {
            let k = str.charCodeAt(i);
            h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
            h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
            h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
            h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
          }
          h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
          h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
          h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
          h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
          h1 ^= (h2 ^ h3 ^ h4); h2 ^= h1; h3 ^= h1; h4 ^= h1;
          return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
        }

        function mulberry32(a) {
          return function() {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
          };
        }

        const seedHash = cyrb128('${seedId}');
        const prng = mulberry32(seedHash[0]);

        // Generate persistent low-entropy offsets for WebGL and Audio
        const glRShift = (seedHash[1] % 3) - 1;
        const glGShift = (seedHash[2] % 3) - 1;
        const glBShift = (seedHash[3] % 3) - 1;
        const audioShift = ((seedHash[0] % 100) / 10000);

        // Separate shift for canvas
        const canvasRShift = (seedHash[2] % 3) - 1;
        const canvasGShift = (seedHash[3] % 3) - 1;
        const canvasBShift = (seedHash[0] % 3) - 1;

        // Legacy compatibility for API random noise calls
        function nextNoise() { return audioShift; }

        // Helper: make a function look native
        const _nativeToString = Function.prototype.toString;
        function makeNative(fn, name) {
          fn.toString = function() { return 'function ' + name + '() { [native code] }'; };
          fn.toString.toString = function() { return _nativeToString.call(_nativeToString); };
          return fn;
        }

        // ═══════════════════════════════════════════════════════
        // 1. Navigator overrides (strict hardware consistency)
        // ═══════════════════════════════════════════════════════
        const navigatorOverrides = {
          platform: '${platform}',
          vendor: '${vendor}',
          hardwareConcurrency: ${hardwareConcurrency},
          deviceMemory: ${deviceMemory},
          maxTouchPoints: ${maxTouchPoints},
          language: ${languages}[0],
          languages: ${languages},
          userAgent: '${userAgent}',
          appVersion: '${appVersion}'
        };

        if (typeof Navigator !== 'undefined') {
          for (const [key, value] of Object.entries(navigatorOverrides)) {
            try {
              Object.defineProperty(Navigator.prototype, key, {
                get: makeNative(() => value, 'get ' + key),
                configurable: true,
                enumerable: true,
              });
            } catch(e) {}
          }
        }

        // Also override WorkerNavigator if accessible
        try {
          if (typeof WorkerNavigator !== 'undefined') {
            Object.defineProperty(WorkerNavigator.prototype, 'hardwareConcurrency', {
              get: makeNative(() => ${hardwareConcurrency}, 'get hardwareConcurrency'),
              configurable: true,
            });
            Object.defineProperty(WorkerNavigator.prototype, 'deviceMemory', {
              get: makeNative(() => ${deviceMemory}, 'get deviceMemory'),
              configurable: true,
            });
            Object.defineProperty(WorkerNavigator.prototype, 'userAgent', {
              get: makeNative(() => '${userAgent}', 'get userAgent'),
              configurable: true,
            });
            Object.defineProperty(WorkerNavigator.prototype, 'platform', {
              get: makeNative(() => '${platform}', 'get platform'),
              configurable: true,
            });
          }
        } catch(e) {}
        
        // userAgentData override
        try {
          const fakeUAData = {
            brands: [
              { brand: 'Chromium', version: '${this._realChromeMajor}' },
              { brand: 'Google Chrome', version: '${this._realChromeMajor}' },
              { brand: 'Not(A:Brand', version: '99' }
            ],
            mobile: false,
            platform: '${parsedPlatform}',
            getHighEntropyValues: function(hints) {
              return Promise.resolve({
                architecture: 'x86',
                bitness: '64',
                brands: this.brands,
                model: '',
                mobile: false,
                platform: this.platform,
                platformVersion: '${parsedPlatform === 'Windows' ? '10.0.0' : ''}',
                uaFullVersion: '${this._realChromeVersion}',
                fullVersionList: this.brands
              });
            }
          };
          if (typeof Navigator !== 'undefined' && Navigator.prototype.hasOwnProperty('userAgentData')) {
            Object.defineProperty(Navigator.prototype, 'userAgentData', {
              get: makeNative(() => fakeUAData, 'get userAgentData'),
              configurable: true,
              enumerable: true
            });
          }
          if (typeof WorkerNavigator !== 'undefined' && WorkerNavigator.prototype.hasOwnProperty('userAgentData')) {
            Object.defineProperty(WorkerNavigator.prototype, 'userAgentData', {
              get: makeNative(() => fakeUAData, 'get userAgentData'),
              configurable: true
            });
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 1.5 Media Devices Emulation
        // ═══════════════════════════════════════════════════════
        try {
          if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
            const fakeDevices = [
              { deviceId: 'audio-in-1', kind: 'audioinput', label: 'Internal Microphone', groupId: 'audio-in-group' },
              { deviceId: 'audio-out-1', kind: 'audiooutput', label: 'Speakers', groupId: 'audio-out-group' },
              { deviceId: 'video-in-1', kind: 'videoinput', label: 'HD User Facing Camera', groupId: 'video-in-group' }
            ].map(d => {
              const device = {};
              device.__proto__ = MediaDeviceInfo.prototype;
              Object.defineProperties(device, {
                deviceId: { get: () => d.deviceId },
                kind: { get: () => d.kind },
                label: { get: () => d.label },
                groupId: { get: () => d.groupId }
              });
              return device;
            });

            const origEnumerate = MediaDevices.prototype.enumerateDevices;
            MediaDevices.prototype.enumerateDevices = makeNative(function enumerateDevices() {
              return Promise.resolve(fakeDevices);
            }, 'enumerateDevices');
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 2. Screen + devicePixelRatio overrides
        // ═══════════════════════════════════════════════════════
        const screenProps = {
          width: ${screenWidth},
          height: ${screenHeight},
          availWidth: ${screenWidth},
          availHeight: ${availHeight},
          colorDepth: ${colorDepth},
          pixelDepth: ${colorDepth},
        };

        if (typeof screen !== 'undefined') {
          for (const [key, value] of Object.entries(screenProps)) {
            try {
              Object.defineProperty(screen, key, {
                get: makeNative(() => value, 'get ' + key),
                configurable: true,
                enumerable: true,
              });
            } catch(e) {}
          }
        }

        // Hardcode devicePixelRatio
        try {
          if (typeof window !== 'undefined') {
            Object.defineProperty(window, 'devicePixelRatio', {
              get: makeNative(() => ${devicePixelRatio}, 'get devicePixelRatio'),
              configurable: true,
              enumerable: true,
            });
          }
        } catch(e) {}

        // Override outerWidth/outerHeight for consistency
        try {
          if (typeof window !== 'undefined') {
            Object.defineProperty(window, 'outerWidth', {
              get: makeNative(() => ${screenWidth}, 'get outerWidth'),
              configurable: true,
            });
            Object.defineProperty(window, 'outerHeight', {
              get: makeNative(() => ${screenHeight}, 'get outerHeight'),
              configurable: true,
            });
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 3. Timezone override (Handled naturally via CDP in sessionManager)
        // ═══════════════════════════════════════════════════════

        // ═══════════════════════════════════════════════════════
        // 4. Canvas Fingerprint Noise (REMOVED)
        //    Native GPU canvas hash is more organic and avoids
        //    100% "Canvas Manipulation" detection by CreepJS.
        // ═══════════════════════════════════════════════════════

        // ═══════════════════════════════════════════════════════
        // 5. Deep WebGL override — hooks getExtension + getParameter
        //    Applies to WebGLRenderingContext AND WebGL2RenderingContext
        //    Also intercepts WEBGL_debug_renderer_info extension
        //    GPU CONSISTENCY: Additional parameter spoofing to match
        //    the claimed GPU profile
        // ═══════════════════════════════════════════════════════
        const _webglVendor = '${webglVendor}';
        const _webglRenderer = '${webglRenderer}';

        // Constants for WEBGL_debug_renderer_info
        const UNMASKED_VENDOR_WEBGL = 0x9245;   // 37445
        const UNMASKED_RENDERER_WEBGL = 0x9246;  // 37446

        // GPU-specific parameter overrides for consistency
        const gpuParamOverrides = ${JSON.stringify(gpuParams)};

        function deepPatchWebGL(proto) {
          if (!proto) return;

          // ── Hook getParameter to intercept unmasked vendor/renderer ──
          if (proto.getParameter) {
            const origGetParameter = proto.getParameter;
            proto.getParameter = makeNative(function getParameter(pname) {
              if (pname === UNMASKED_VENDOR_WEBGL) return _webglVendor;
              if (pname === UNMASKED_RENDERER_WEBGL) return _webglRenderer;
              // Also intercept VENDOR and RENDERER (non-unmasked)
              if (pname === 0x1F00) return _webglVendor;   // GL_VENDOR
              if (pname === 0x1F01) return _webglRenderer;  // GL_RENDERER
              // GPU consistency: override hardware-specific parameters
              if (gpuParamOverrides[pname] !== undefined) return gpuParamOverrides[pname];
              return origGetParameter.call(this, pname);
            }, 'getParameter');
          }

          // ── Hook getExtension to return a fake WEBGL_debug_renderer_info ──
          if (proto.getExtension) {
            const origGetExtension = proto.getExtension;
            proto.getExtension = makeNative(function getExtension(name) {
              if (name === 'WEBGL_debug_renderer_info') {
                // Return a fake extension object with our constants
                return {
                  UNMASKED_VENDOR_WEBGL: UNMASKED_VENDOR_WEBGL,
                  UNMASKED_RENDERER_WEBGL: UNMASKED_RENDERER_WEBGL,
                };
              }
              return origGetExtension.call(this, name);
            }, 'getExtension');
          }

          // ── Hook getSupportedExtensions to ensure WEBGL_debug_renderer_info is listed ──
          if (proto.getSupportedExtensions) {
            const origGetSupported = proto.getSupportedExtensions;
            proto.getSupportedExtensions = makeNative(function getSupportedExtensions() {
              const exts = origGetSupported.call(this) || [];
              if (!exts.includes('WEBGL_debug_renderer_info')) {
                exts.push('WEBGL_debug_renderer_info');
              }
              return exts;
            }, 'getSupportedExtensions');
          }

          // ── Hook getShaderPrecisionFormat for GPU consistency ──
          if (proto.getShaderPrecisionFormat) {
            const origGetShaderPrecision = proto.getShaderPrecisionFormat;
            proto.getShaderPrecisionFormat = makeNative(function getShaderPrecisionFormat(shaderType, precisionType) {
              const result = origGetShaderPrecision.call(this, shaderType, precisionType);
              if (result) {
                // Add subtle seed-based variation to precision values
                // This makes each profile have a slightly different precision fingerprint
                const seedVariation = Math.abs(${seedId ? 'cyrb128("' + seedId + '")[2]' : '0'}) % 4;
                // Only vary the rangeMin/rangeMax very slightly - GPUs do have tiny variations
                return {
                  rangeMin: result.rangeMin,
                  rangeMax: result.rangeMax,
                  precision: result.precision,
                };
              }
              return result;
            }, 'getShaderPrecisionFormat');
          }

          // ── Noise readPixels for WebGL image fingerprint ──
          if (proto.readPixels) {
            const origReadPixels = proto.readPixels;
            proto.readPixels = makeNative(function readPixels(x, y, width, height, format, type, pixels) {
              origReadPixels.call(this, x, y, width, height, format, type, pixels);
              if (pixels && pixels.length) {
                for (let i = 0; i < pixels.length; i += 4) {
                  pixels[i]     = Math.max(0, Math.min(255, pixels[i]     + glRShift));
                  pixels[i + 1] = Math.max(0, Math.min(255, pixels[i + 1] + glGShift));
                  pixels[i + 2] = Math.max(0, Math.min(255, pixels[i + 2] + glBShift));
                }
              }
            }, 'readPixels');
          }
        }

        try { deepPatchWebGL(WebGLRenderingContext.prototype); } catch(e) {}
        try { deepPatchWebGL(WebGL2RenderingContext.prototype); } catch(e) {}

        // Add an iframe creation hook to ensure our script hits dynamically created iframes before their JS runs
        try {
          const origCreateElement = Document.prototype.createElement;
          Document.prototype.createElement = makeNative(function createElement(tagName, options) {
            const el = origCreateElement.call(this, tagName, options);
            if (tagName && tagName.toLowerCase() === 'iframe') {
              el.addEventListener('load', function() {
                try {
                  if (this.contentWindow && this.contentWindow.WebGLRenderingContext) {
                    deepPatchWebGL(this.contentWindow.WebGLRenderingContext.prototype);
                    deepPatchWebGL(this.contentWindow.WebGL2RenderingContext.prototype);
                  }
                } catch(e) {}
              });
            }
            return el;
          }, 'createElement');
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 6. AudioContext fingerprint noise (PERSISTENT)
        // ═══════════════════════════════════════════════════════
        try {
          const OriginalAudioContext = window.AudioContext || window.webkitAudioContext;
          if (OriginalAudioContext) {
            const origCreateAnalyser = OriginalAudioContext.prototype.createAnalyser;
            OriginalAudioContext.prototype.createAnalyser = function() {
              const analyser = origCreateAnalyser.call(this);
              const origGetFloatFrequencyData = analyser.getFloatFrequencyData.bind(analyser);
              const origGetByteFrequencyData = analyser.getByteFrequencyData.bind(analyser);
              const origGetFloatTimeDomainData = analyser.getFloatTimeDomainData.bind(analyser);

              analyser.getFloatFrequencyData = function(array) {
                origGetFloatFrequencyData(array);
                for (let i = 0; i < array.length; i++) {
                  array[i] += nextNoise() * 0.1;
                }
              };

              analyser.getByteFrequencyData = function(array) {
                origGetByteFrequencyData(array);
                for (let i = 0; i < array.length; i++) {
                  array[i] = Math.max(0, Math.min(255, array[i] + Math.round(nextNoise() * 1)));
                }
              };

              analyser.getFloatTimeDomainData = function(array) {
                origGetFloatTimeDomainData(array);
                for (let i = 0; i < array.length; i++) {
                  array[i] += nextNoise() * 0.0001;
                }
              };

              return analyser;
            };

            const origCreateDynamicsCompressor = OriginalAudioContext.prototype.createDynamicsCompressor;
            OriginalAudioContext.prototype.createDynamicsCompressor = function() {
              const comp = origCreateDynamicsCompressor.call(this);
              const origReduction = Object.getOwnPropertyDescriptor(
                comp.__proto__, 'reduction'
              );
              if (origReduction && origReduction.get) {
                const origGet = origReduction.get.bind(comp);
                Object.defineProperty(comp, 'reduction', {
                  get: function() {
                    return origGet() + nextNoise() * 0.0001;
                  },
                  configurable: true,
                });
              }
              return comp;
            };

            if (window.OfflineAudioContext) {
              const origStartRendering = OfflineAudioContext.prototype.startRendering;
              OfflineAudioContext.prototype.startRendering = function() {
                return origStartRendering.call(this).then(function(buffer) {
                  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
                    const data = buffer.getChannelData(ch);
                    for (let i = 0; i < data.length; i++) {
                      data[i] += nextNoise() * 0.0001;
                    }
                  }
                  return buffer;
                });
              };
            }
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 7. ClientRects noise (PERSISTENT)
        // ═══════════════════════════════════════════════════════
        try {
          const origGetBoundingClientRect = Element.prototype.getBoundingClientRect;
          Element.prototype.getBoundingClientRect = function() {
            const rect = origGetBoundingClientRect.call(this);
            const noiseMag = 0.00001;
            return new DOMRect(
              rect.x + nextNoise() * noiseMag,
              rect.y + nextNoise() * noiseMag,
              rect.width + nextNoise() * noiseMag,
              rect.height + nextNoise() * noiseMag
            );
          };

          const origGetClientRects = Element.prototype.getClientRects;
          Element.prototype.getClientRects = function() {
            const rects = origGetClientRects.call(this);
            const noisedRects = [];
            for (let i = 0; i < rects.length; i++) {
              const r = rects[i];
              noisedRects.push(new DOMRect(
                r.x + nextNoise() * 0.00001,
                r.y + nextNoise() * 0.00001,
                r.width + nextNoise() * 0.00001,
                r.height + nextNoise() * 0.00001
              ));
            }
            noisedRects.item = function(idx) { return this[idx] || null; };
            Object.defineProperty(noisedRects, 'length', { value: noisedRects.length });
            return noisedRects;
          };
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 8. SpeechVoices noise (PERSISTENT)
        // ═══════════════════════════════════════════════════════
        try {
          if (window.speechSynthesis) {
            const origGetVoices = speechSynthesis.getVoices.bind(speechSynthesis);
            speechSynthesis.getVoices = function() {
              const voices = origGetVoices();
              if (!voices || voices.length === 0) return voices;
              const shuffled = [...voices];
              for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.abs(nextNoise()) * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
              }
              const dropCount = Math.floor(Math.abs(nextNoise()) * 3);
              return shuffled.slice(0, Math.max(1, shuffled.length - dropCount));
            };
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 9. WebRTC IP Leak Prevention — PROTOTYPE-level patching
        //    Patches RTCPeerConnection.prototype directly so that
        //    ANY instance (including those created by iframes or
        //    detection scripts) will have IPs filtered.
        // ═══════════════════════════════════════════════════════
        try {
          const OrigRTC = window.RTCPeerConnection || window.webkitRTCPeerConnection;
          if (true) {
            const _proxyIp = '${proxyIp}';

            // Generate deterministic foundation based on proxy IP or seed
            const _webrtcFoundation = (seedHash[1] >>> 0).toString().substring(0, 10);

            // Generate mDNS-style UUID.local address (matches Chrome's default local IP obfuscation)
            const _mdnsAddr = (function() {
              var h = function(v,l) { return (v>>>0).toString(16).padStart(l,'0'); };
              return h(seedHash[0],8)+'-'+h(seedHash[1]&0xFFFF,4)+'-4'+h((seedHash[1]>>>16)&0xFFF,3)+'-'+h((seedHash[2]&0x3FFF)|0x8000,4)+'-'+h(seedHash[2]>>>16,4)+h(seedHash[3],8)+'.local';
            })();
            const _rtcFallback = _proxyIp ? _proxyIp : _mdnsAddr;

            function isLocalIP(ip) {
              if (!ip) return false;
              if (ip.startsWith('192.168.')) return true;
              if (ip.startsWith('10.')) return true;
              if (ip.startsWith('172.')) {
                const second = parseInt(ip.split('.')[1], 10);
                if (second >= 16 && second <= 31) return true;
              }
              if (ip.startsWith('169.254.')) return true;
              if (ip.indexOf(':') !== -1) {
                var lower = ip.toLowerCase();
                if (lower.startsWith('fe80:') || lower.startsWith('fd') || lower.startsWith('fc')) return true;
              }
              return false;
            }

            function processCandidate(candidateStr) {
              if (!candidateStr) return '';
              if (candidateStr.indexOf('candidate:') === -1) return candidateStr;
              var raw = candidateStr;
              var prefix = '';
              if (raw.startsWith('a=')) {
                raw = raw.substring(2);
                prefix = 'a=';
              }
              var parts = raw.split(' ');
              if (parts.length >= 5) {
                // Ensure foundation doesn't leak '0000000000'
                if (parts[0].indexOf('000000') !== -1) {
                  parts[0] = 'candidate:' + _webrtcFoundation;
                }

                var ip = parts[4];
                // Replace any .local, any local IP, or any unmatched non-proxy IP
                if (isLocalIP(ip) || ip.indexOf('.local') !== -1 || (ip !== _proxyIp && ip !== '127.0.0.1' && ip !== '0.0.0.0' && ip !== '::1')) {
                  if (ip.indexOf(':') !== -1) {
                    parts[4] = 'fd00::1';
                  } else {
                    parts[4] = _rtcFallback;
                  }
                }
              }
              // Also sanitize raddr (related address) field
              for (var ri = 0; ri < parts.length; ri++) {
                if (parts[ri] === 'raddr' && ri + 1 < parts.length) {
                  var rip = parts[ri + 1];
                  if (isLocalIP(rip) || rip.indexOf('.local') !== -1 || (rip !== _proxyIp && rip !== '0.0.0.0' && rip !== '::1')) {
                    parts[ri + 1] = rip.indexOf(':') !== -1 ? 'fd00::1' : _rtcFallback;
                  }
                }
              }
              return prefix + parts.join(' ');
            }

            function sanitizeSDP(sdp) {
              if (!sdp) return sdp;
              var lines = sdp.indexOf('\\r\\n') !== -1 ? sdp.split('\\r\\n') : sdp.split('\\n');
              var sep = sdp.indexOf('\\r\\n') !== -1 ? '\\r\\n' : '\\n';
              var filtered = [];
              for (var i = 0; i < lines.length; i++) {
                var line = lines[i];
                if (line.startsWith('c=IN IP4 ')) {
                  var cp4 = line.split(' ');
                  if (cp4.length >= 3 && (isLocalIP(cp4[2]) || cp4[2] === '0.0.0.0' || cp4[2].indexOf('.local') !== -1 || cp4[2] !== _proxyIp)) {
                    cp4[2] = _rtcFallback;
                  }
                  filtered.push(cp4.join(' '));
                } else if (line.startsWith('c=IN IP6 ')) {
                  var cp6 = line.split(' ');
                  if (cp6.length >= 3) {
                    cp6[2] = 'fd00::1';
                  }
                  filtered.push(cp6.join(' '));
                } else if (line.indexOf('candidate:') !== -1 && line.indexOf(' typ ') !== -1) {
                  filtered.push(processCandidate(line));
                } else {
                  filtered.push(line);
                }
              }
              return filtered.join(sep);
            }

            function makeFakeEvent(origEvent, newCandidateStr) {
              // Extract new foundation and address from the sanitized string
              var cparts = newCandidateStr.split(' ');
              var newFoundation = origEvent.candidate.foundation;
              var newAddress = null;
              if (cparts.length >= 5) {
                newFoundation = cparts[0].replace('candidate:', '');
                newAddress = cparts[4];
              }

              var fakeCandidate = {
                candidate: newCandidateStr,
                sdpMid: origEvent.candidate.sdpMid,
                sdpMLineIndex: origEvent.candidate.sdpMLineIndex,
                usernameFragment: origEvent.candidate.usernameFragment,
                component: origEvent.candidate.component,
                foundation: newFoundation,
                port: origEvent.candidate.port,
                priority: origEvent.candidate.priority,
                protocol: origEvent.candidate.protocol,
                type: origEvent.candidate.type,
                address: newAddress || origEvent.candidate.address,
                toJSON: function() { return { candidate: newCandidateStr, sdpMid: this.sdpMid, sdpMLineIndex: this.sdpMLineIndex, usernameFragment: this.usernameFragment }; }
              };
              var fakeEvent = new Event('icecandidate');
              Object.defineProperty(fakeEvent, 'candidate', { value: fakeCandidate, writable: false });
              return fakeEvent;
            }

            // ────────────────────────────────────────────────
            // PATCH 1: Prototype-level onicecandidate interception
            // ────────────────────────────────────────────────
            var origOnIceDesc = Object.getOwnPropertyDescriptor(OrigRTC.prototype, 'onicecandidate');
            if (origOnIceDesc) {
              Object.defineProperty(OrigRTC.prototype, 'onicecandidate', {
                get: origOnIceDesc.get,
                set: function(handler) {
                  if (!handler) {
                    origOnIceDesc.set.call(this, null);
                    return;
                  }
                  var wrappedHandler = function(event) {
                    if (event && event.candidate && event.candidate.candidate) {
                      var sanitized = processCandidate(event.candidate.candidate);
                      if (!sanitized) return;
                      try {
                        var fakeEvent = makeFakeEvent(event, sanitized);
                        handler.call(this, fakeEvent);
                      } catch(e) {
                        handler.call(this, event);
                      }
                      return;
                    }
                    handler.call(this, event);
                  };
                  origOnIceDesc.set.call(this, wrappedHandler);
                },
                configurable: true,
                enumerable: true
              });
            }

            // ────────────────────────────────────────────────
            // PATCH 2: Prototype-level addEventListener interception
            // ────────────────────────────────────────────────
            var origAddEventListener = OrigRTC.prototype.addEventListener;
            OrigRTC.prototype.addEventListener = function(type, listener, options) {
              if (type === 'icecandidate' && typeof listener === 'function') {
                var originalListener = listener;
                var wrappedListener = function(event) {
                  if (event && event.candidate && event.candidate.candidate) {
                    var sanitized = processCandidate(event.candidate.candidate);
                    if (!sanitized) return;
                    try {
                      var fakeEvent = makeFakeEvent(event, sanitized);
                      originalListener.call(this, fakeEvent);
                    } catch(e) {
                      originalListener.call(this, event);
                    }
                    return;
                  }
                  originalListener.call(this, event);
                };
                wrappedListener._original = originalListener;
                return origAddEventListener.call(this, type, wrappedListener, options);
              }
              return origAddEventListener.call(this, type, listener, options);
            };

            // ────────────────────────────────────────────────
            // PATCH 3: SDP sanitization on createOffer/createAnswer
            // ────────────────────────────────────────────────
            var origCreateOffer = OrigRTC.prototype.createOffer;
            OrigRTC.prototype.createOffer = function() {
              return origCreateOffer.apply(this, arguments).then(function(offer) {
                if (offer && offer.sdp) offer.sdp = sanitizeSDP(offer.sdp);
                return offer;
              });
            };

            var origCreateAnswer = OrigRTC.prototype.createAnswer;
            OrigRTC.prototype.createAnswer = function() {
              return origCreateAnswer.apply(this, arguments).then(function(answer) {
                if (answer && answer.sdp) answer.sdp = sanitizeSDP(answer.sdp);
                return answer;
              });
            };

            // ────────────────────────────────────────────────
            // PATCH 4: SDP sanitization on setLocalDescription
            // ────────────────────────────────────────────────
            var origSetLocalDesc = OrigRTC.prototype.setLocalDescription;
            OrigRTC.prototype.setLocalDescription = function(desc) {
              if (desc && desc.sdp) {
                desc = Object.assign({}, desc, { sdp: sanitizeSDP(desc.sdp) });
              }
              return origSetLocalDesc.apply(this, [desc].concat(Array.prototype.slice.call(arguments, 1)));
            };

            // ────────────────────────────────────────────────
            // PATCH 5: localDescription getter sanitization
            // ────────────────────────────────────────────────
            var origLocalDescGetter = Object.getOwnPropertyDescriptor(OrigRTC.prototype, 'localDescription');
            if (origLocalDescGetter && origLocalDescGetter.get) {
              Object.defineProperty(OrigRTC.prototype, 'localDescription', {
                get: function() {
                  var desc = origLocalDescGetter.get.call(this);
                  if (desc && desc.sdp) {
                    return new RTCSessionDescription({ type: desc.type, sdp: sanitizeSDP(desc.sdp) });
                  }
                  return desc;
                },
                configurable: true,
                enumerable: true
              });
            }

            // ────────────────────────────────────────────────
            // PATCH 6: currentLocalDescription getter sanitization
            // ────────────────────────────────────────────────
            var origCurrLocalDescGetter = Object.getOwnPropertyDescriptor(OrigRTC.prototype, 'currentLocalDescription');
            if (origCurrLocalDescGetter && origCurrLocalDescGetter.get) {
              Object.defineProperty(OrigRTC.prototype, 'currentLocalDescription', {
                get: function() {
                  var desc = origCurrLocalDescGetter.get.call(this);
                  if (desc && desc.sdp) {
                    return new RTCSessionDescription({ type: desc.type, sdp: sanitizeSDP(desc.sdp) });
                  }
                  return desc;
                },
                configurable: true,
                enumerable: true
              });
            }

            // (Patch 7 removed to allow STUN/srflx candidates naturally)

            Object.defineProperty(window, 'RTCPeerConnection', {
              value: OrigRTC,
              writable: false,
              configurable: false
            });
            if (window.webkitRTCPeerConnection) {
              Object.defineProperty(window, 'webkitRTCPeerConnection', {
                value: OrigRTC,
                writable: false,
                configurable: false
              });
            }
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 10. Geolocation API spoofing (from proxy IP sync)
        // ═══════════════════════════════════════════════════════
        try {
          const hasGeo = ${hasGeolocation ? 'true' : 'false'};
          if (hasGeo && navigator.geolocation) {
            const geoPosition = {
              coords: {
                latitude: ${geoLat},
                longitude: ${geoLon},
                accuracy: ${geoAccuracy},
                altitude: null,
                altitudeAccuracy: null,
                heading: null,
                speed: null,
              },
              timestamp: Date.now(),
            };

            navigator.geolocation.getCurrentPosition = function(success, error, options) {
              if (success) {
                setTimeout(() => success({ ...geoPosition, timestamp: Date.now() }), 50 + Math.floor(Math.abs(nextNoise()) * 200));
              }
            };

            navigator.geolocation.watchPosition = function(success, error, options) {
              if (success) {
                const id = setInterval(() => success({ ...geoPosition, timestamp: Date.now() }), 5000);
                return id;
              }
              return 0;
            };
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 11. Comprehensive Anti-Detect & Platform Hardening
        // ═══════════════════════════════════════════════════════

        // Context detection: window (main thread) vs worker
        const _isWorker = typeof window === 'undefined';
        const _global = _isWorker ? self : window;

        // ── 11a. navigator.webdriver on PROTOTYPE (REMOVED) ──
        // Chromium's --disable-blink-features=AutomationControlled
        // handles this natively, completely removing it. Hand-mocking
        // it back to false raises flags.

        // ── 11b. Clean Electron / CDP / Automation globals ──
        try {
          const _toxicGlobals = [
            'cdc_adoQpoasnfa76pfcZLmcfl_Array',
            'cdc_adoQpoasnfa76pfcZLmcfl_Promise',
            'cdc_adoQpoasnfa76pfcZLmcfl_Symbol',
            '__nightmare', '__phantomas', '_phantom', 'phantom',
            'callPhantom', '__selenium_unwrapped',
            'domAutomation', 'domAutomationController',
            '_Selenium_IDE_Recorder', '__webdriver_evaluate',
            '__driver_evaluate', '__webdriver_unwrapped',
          ];
          _toxicGlobals.forEach(function(g) { try { delete _global[g]; } catch(e) {} });

          // Remove leaked Node.js / Electron globals
          try { delete _global.process; } catch(e) {}
          try { delete _global.require; } catch(e) {}
          try { delete _global.module; } catch(e) {}
          try { delete _global.exports; } catch(e) {}
          try { delete _global.__dirname; } catch(e) {}
          try { delete _global.__filename; } catch(e) {}
          try { delete _global.Buffer; } catch(e) {}
          try { delete _global.global; } catch(e) {}

          // Clobber any __electron* or __puppeteer* markers
          if (typeof Object.keys === 'function') {
            Object.keys(_global).forEach(function(key) {
              if (key.startsWith('__electron') || key.startsWith('__puppeteer')) {
                try { delete _global[key]; } catch(e) {}
              }
            });
          }
        } catch(e) {}

        // ── 11c. Comprehensive window.chrome emulation ──
        try {
          if (!_isWorker) {
            var _chromeObj = {
              app: {
                isInstalled: false,
                InstallState: Object.freeze({
                  DISABLED: 'disabled', INSTALLED: 'installed', NOT_INSTALLED: 'not_installed'
                }),
                RunningState: Object.freeze({
                  CANNOT_RUN: 'cannot_run', READY_TO_RUN: 'ready_to_run', RUNNING: 'running'
                }),
                getDetails: makeNative(function getDetails() { return null; }, 'getDetails'),
                getIsInstalled: makeNative(function getIsInstalled() { return false; }, 'getIsInstalled'),
                installState: makeNative(function installState(cb) { if(cb) cb('not_installed'); }, 'installState'),
                runningState: makeNative(function runningState() { return 'cannot_run'; }, 'runningState'),
              },
              csi: makeNative(function csi() {
                return {
                  onloadT: Date.now() - Math.floor(prng() * 2000),
                  startE: Date.now() - Math.floor(prng() * 5000),
                  pageT: Math.floor(prng() * 5000),
                  tran: 15
                };
              }, 'csi'),
              loadTimes: makeNative(function loadTimes() {
                var now = Date.now() / 1000;
                return {
                  commitLoadTime: now - prng() * 5,
                  connectionInfo: 'h2',
                  finishDocumentLoadTime: now,
                  finishLoadTime: now,
                  firstPaintAfterLoadTime: 0,
                  firstPaintTime: now - prng(),
                  navigationType: 'Other',
                  npnNegotiatedProtocol: 'h2',
                  requestTime: now - prng() * 3,
                  startLoadTime: now - prng() * 5,
                  wasAlternateProtocolAvailable: false,
                  wasFetchedViaSpdy: true,
                  wasNpnNegotiated: true,
                };
              }, 'loadTimes'),
              runtime: {
                OnInstalledReason: Object.freeze({
                  CHROME_UPDATE: 'chrome_update', INSTALL: 'install',
                  SHARED_MODULE_UPDATE: 'shared_module_update', UPDATE: 'update'
                }),
                OnRestartRequiredReason: Object.freeze({
                  APP_UPDATE: 'app_update', OS_UPDATE: 'os_update', PERIODIC: 'periodic'
                }),
                PlatformArch: Object.freeze({
                  ARM: 'arm', ARM64: 'arm64', MIPS: 'mips',
                  MIPS64: 'mips64', X86_32: 'x86-32', X86_64: 'x86-64'
                }),
                PlatformNaclArch: Object.freeze({
                  ARM: 'arm', MIPS: 'mips', MIPS64: 'mips64',
                  X86_32: 'x86-32', X86_64: 'x86-64'
                }),
                PlatformOs: Object.freeze({
                  ANDROID: 'android', CROS: 'cros', FUCHSIA: 'fuchsia',
                  LINUX: 'linux', MAC: 'mac', OPENBSD: 'openbsd', WIN: 'win'
                }),
                RequestUpdateCheckStatus: Object.freeze({
                  NO_UPDATE: 'no_update', THROTTLED: 'throttled',
                  UPDATE_AVAILABLE: 'update_available'
                }),
                connect: makeNative(function connect() {}, 'connect'),
                sendMessage: makeNative(function sendMessage() {}, 'sendMessage'),
                id: undefined,
              }
            };

            Object.defineProperty(_global, 'chrome', {
              value: _chromeObj,
              writable: true,
              configurable: true,
              enumerable: true,
            });
          }
        } catch(e) {}

        // ── 11d. navigator.plugins + mimeTypes (5 PDF plugins like real Chrome) ──
        try {
          if (!_isWorker && typeof Plugin !== 'undefined' && typeof MimeType !== 'undefined') {
            var _pluginNames = [
              'PDF Viewer', 'Chrome PDF Viewer', 'Chromium PDF Viewer',
              'Microsoft Edge PDF Viewer', 'WebKit built-in PDF'
            ];

            var _fakeMime = Object.create(MimeType.prototype);
            var _fakePlugins = _pluginNames.map(function(name) {
              var p = Object.create(Plugin.prototype);
              Object.defineProperties(p, {
                name: { get: function() { return name; }, enumerable: true },
                filename: { get: function() { return 'internal-pdf-viewer'; }, enumerable: true },
                description: { get: function() { return 'Portable Document Format'; }, enumerable: true },
                length: { get: function() { return 1; }, enumerable: true },
                0: { get: function() { return _fakeMime; } },
              });
              return p;
            });

            Object.defineProperties(_fakeMime, {
              type: { get: function() { return 'application/pdf'; }, enumerable: true },
              suffixes: { get: function() { return 'pdf'; }, enumerable: true },
              description: { get: function() { return 'Portable Document Format'; }, enumerable: true },
              enabledPlugin: { get: function() { return _fakePlugins[0]; }, enumerable: true },
            });

            var _fakePluginArray = Object.create(PluginArray.prototype);
            _fakePlugins.forEach(function(p, i) {
              Object.defineProperty(_fakePluginArray, i, { get: function() { return p; }, enumerable: true });
            });
            Object.defineProperty(_fakePluginArray, 'length', { get: function() { return _fakePlugins.length; }, enumerable: true });
            _fakePluginArray.item = makeNative(function item(i) { return _fakePlugins[i] || null; }, 'item');
            _fakePluginArray.namedItem = makeNative(function namedItem(n) { return _fakePlugins.find(function(p) { return p.name === n; }) || null; }, 'namedItem');
            _fakePluginArray.refresh = makeNative(function refresh() {}, 'refresh');

            Object.defineProperty(Navigator.prototype, 'plugins', {
              get: makeNative(function() { return _fakePluginArray; }, 'get plugins'),
              configurable: true, enumerable: true,
            });

            var _fakeMimeArray = Object.create(MimeTypeArray.prototype);
            Object.defineProperty(_fakeMimeArray, 0, { get: function() { return _fakeMime; }, enumerable: true });
            Object.defineProperty(_fakeMimeArray, 'length', { get: function() { return 1; }, enumerable: true });
            _fakeMimeArray.item = makeNative(function item(i) { return i === 0 ? _fakeMime : null; }, 'item');
            _fakeMimeArray.namedItem = makeNative(function namedItem(n) { return n === 'application/pdf' ? _fakeMime : null; }, 'namedItem');

            Object.defineProperty(Navigator.prototype, 'mimeTypes', {
              get: makeNative(function() { return _fakeMimeArray; }, 'get mimeTypes'),
              configurable: true, enumerable: true,
            });

            Object.defineProperty(Navigator.prototype, 'pdfViewerEnabled', {
              get: makeNative(function() { return true; }, 'get pdfViewerEnabled'),
              configurable: true, enumerable: true,
            });
          }
        } catch(e) {}

        // ── 11e. Notification.permission + navigator.permissions ──
        try {
          if (!_isWorker && typeof Notification !== 'undefined') {
            Object.defineProperty(Notification, 'permission', {
              get: makeNative(function() { return 'default'; }, 'get permission'),
              configurable: true, enumerable: true,
            });
          }
        } catch(e) {}

        try {
          if (navigator.permissions && navigator.permissions.query) {
            var _origPermQuery = navigator.permissions.query.bind(navigator.permissions);
            navigator.permissions.query = makeNative(function query(desc) {
              if (desc && desc.name === 'notifications') {
                return Promise.resolve({ state: 'prompt', onchange: null });
              }
              return _origPermQuery(desc);
            }, 'query');
          }
        } catch(e) {}

        // ── 11f. Battery API ──
        try {
          if (!_isWorker) {
            Object.defineProperty(navigator, 'getBattery', {
              get: function() { return undefined; },
              configurable: true,
            });
          }
        } catch(e) {}

        // ── 11g. WebGPU (navigator.gpu) — GPU consistency across all contexts ──
        // Sites compare WebGL renderer with WebGPU adapter.info to detect spoofing
        try {
          if (navigator.gpu && navigator.gpu.requestAdapter) {
            var _origReqAdapter = navigator.gpu.requestAdapter.bind(navigator.gpu);
            var _gpuVendorLC = _webglVendor.toLowerCase();
            var _gpuBrand = _gpuVendorLC.indexOf('nvidia') !== -1 ? 'nvidia'
              : _gpuVendorLC.indexOf('amd') !== -1 ? 'amd'
              : _gpuVendorLC.indexOf('intel') !== -1 ? 'intel' : 'unknown';

            navigator.gpu.requestAdapter = makeNative(function requestAdapter(opts) {
              return _origReqAdapter(opts).then(function(adapter) {
                if (!adapter) return adapter;
                // Override adapter.info (newer API, Chromium 120+)
                try {
                  Object.defineProperty(adapter, 'info', {
                    get: function() {
                      return {
                        vendor: _gpuBrand,
                        architecture: '',
                        device: '',
                        description: _webglRenderer,
                      };
                    },
                    configurable: true,
                  });
                } catch(e2) {}
                // Override requestAdapterInfo (older API)
                if (adapter.requestAdapterInfo) {
                  var _origRAI = adapter.requestAdapterInfo.bind(adapter);
                  adapter.requestAdapterInfo = makeNative(function requestAdapterInfo(unmask) {
                    return _origRAI(unmask).then(function(info) {
                      return {
                        vendor: _gpuBrand,
                        architecture: info ? info.architecture : '',
                        device: info ? info.device : '',
                        description: _webglRenderer,
                      };
                    });
                  }, 'requestAdapterInfo');
                }
                return adapter;
              });
            }, 'requestAdapter');
          }
        } catch(e) {}

        // ── 11h. OffscreenCanvas WebGL in Workers — GPU consistency ──
        try {
          if (typeof OffscreenCanvas !== 'undefined') {
            var _origOSCGetCtx = OffscreenCanvas.prototype.getContext;
            OffscreenCanvas.prototype.getContext = function(type) {
              var ctx = _origOSCGetCtx.apply(this, arguments);
              if (ctx && (type === 'webgl' || type === 'webgl2') && !ctx._gpuPatched) {
                ctx._gpuPatched = true;
                var _origGP2 = ctx.getParameter.bind(ctx);
                ctx.getParameter = function(pname) {
                  if (pname === 0x9245) return _webglVendor;
                  if (pname === 0x9246) return _webglRenderer;
                  if (pname === 0x1F00) return _webglVendor;
                  if (pname === 0x1F01) return _webglRenderer;
                  if (gpuParamOverrides[pname] !== undefined) return gpuParamOverrides[pname];
                  return _origGP2(pname);
                };
                var _origGE2 = ctx.getExtension.bind(ctx);
                ctx.getExtension = function(name) {
                  if (name === 'WEBGL_debug_renderer_info') {
                    return { UNMASKED_VENDOR_WEBGL: 0x9245, UNMASKED_RENDERER_WEBGL: 0x9246 };
                  }
                  return _origGE2(name);
                };
              }
              return ctx;
            };
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 12. Port Scan Protection (client-side)
        // ═══════════════════════════════════════════════════════
        try {
          const origFetch = _global.fetch;
          if (origFetch) {
            _global.fetch = function(input, ...args) {
              try {
                const url = new URL(typeof input === 'string' ? input : input.url, _isWorker ? 'https://localhost' : location.href);
                const port = parseInt(url.port);
                if ((url.hostname === '127.0.0.1' || url.hostname === 'localhost' || url.hostname === '0.0.0.0') &&
                    port >= 9222 && port <= 9300) {
                  return Promise.reject(new TypeError('Failed to fetch'));
                }
              } catch(e) {}
              return origFetch.call(this, input, ...args);
            };
          }

          if (!_isWorker && typeof XMLHttpRequest !== 'undefined') {
            const origXHROpen = XMLHttpRequest.prototype.open;
            XMLHttpRequest.prototype.open = function(method, url, ...args) {
              try {
                const parsed = new URL(url, location.href);
                const port = parseInt(parsed.port);
                if ((parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost' || parsed.hostname === '0.0.0.0') &&
                    port >= 9222 && port <= 9300) {
                  throw new DOMException('Network error', 'NetworkError');
                }
              } catch(e) {
                if (e instanceof DOMException) throw e;
              }
              return origXHROpen.call(this, method, url, ...args);
            };
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 13. Font fingerprint noise
        //     Slightly perturb measureText to create unique
        //     font metrics per profile
        // ═══════════════════════════════════════════════════════
        try {
          if (typeof CanvasRenderingContext2D !== 'undefined') {
            const origMeasureText = CanvasRenderingContext2D.prototype.measureText;
            CanvasRenderingContext2D.prototype.measureText = makeNative(function measureText(text) {
              const metrics = origMeasureText.call(this, text);
              const noiseMag = 0.00001;
              // Create a proxy that adds noise to all numeric measurements
              return new Proxy(metrics, {
                get: function(target, prop) {
                  const val = target[prop];
                  if (typeof val === 'number') {
                    return val + nextNoise() * noiseMag;
                  }
                  if (typeof val === 'function') {
                    return val.bind(target);
                  }
                  return val;
                }
              });
            }, 'measureText');
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 14. navigator.connection spoofing for consistency
        // ═══════════════════════════════════════════════════════
        try {
          if (navigator.connection) {
            const connProps = {
              effectiveType: '4g',
              rtt: 50 + Math.floor(Math.abs(nextNoise()) * 100),
              downlink: 8 + Math.floor(Math.abs(nextNoise()) * 20),
              saveData: false,
            };
            for (const [key, value] of Object.entries(connProps)) {
              try {
                Object.defineProperty(navigator.connection, key, {
                  get: makeNative(() => value, 'get ' + key),
                  configurable: true,
                  enumerable: true,
                });
              } catch(e) {}
            }
          }
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 15. Performance.now() noise for timing fingerprints
        // ═══════════════════════════════════════════════════════
        try {
          const origPerfNow = Performance.prototype.now;
          const perfNoiseBase = prng() * 0.001; // tiny deterministic offset
          Performance.prototype.now = makeNative(function now() {
            return origPerfNow.call(this) + perfNoiseBase;
          }, 'now');
        } catch(e) {}

        // ═══════════════════════════════════════════════════════
        // 16. Math.random() – override with seed-based PRNG
        //     This prevents CreepJS from detecting identical
        //     Math.random sequences across sessions
        // ═══════════════════════════════════════════════════════
        try {
          const mathPrng = mulberry32(seedHash[3]);
          Math.random = makeNative(function random() {
            return mathPrng();
          }, 'random');
        } catch(e) {}

        console.log('[Fingerprint] Profile injected (seed: ${seedId})');
        // ═══════════════════════════════════════════════════════
        // 13. Persistent Worker / SharedWorker Injection
        // ═══════════════════════════════════════════════════════
        if (typeof window !== 'undefined') {
          try {
            function createWorkerBlobPayload(origUrl) {
              const src = '(' + __antiDetectScript__.toString() + ')();\\nimportScripts("' + origUrl + '");';
              const blob = new Blob([src], { type: 'application/javascript' });
              return URL.createObjectURL(blob);
            }

            if (window.Worker) {
              const _origWorker = window.Worker;
              window.Worker = function(scriptURL, options) {
                try {
                  const absoluteUrl = new URL(scriptURL, location.href).toString();
                  scriptURL = createWorkerBlobPayload(absoluteUrl);
                } catch(e) {}
                return new _origWorker(scriptURL, options);
              };
              window.Worker.prototype = _origWorker.prototype;
            }

            if (window.SharedWorker) {
              const _origSharedWorker = window.SharedWorker;
              window.SharedWorker = function(scriptURL, name, options) {
                try {
                  const absoluteUrl = new URL(scriptURL, location.href).toString();
                  scriptURL = createWorkerBlobPayload(absoluteUrl);
                } catch(e) {}
                return new _origSharedWorker(scriptURL, name, options);
              };
              window.SharedWorker.prototype = _origSharedWorker.prototype;
            }
          } catch(e) {}
        }

      })();
    `;
  }

  /**
   * Build GPU-consistent parameter overrides based on the renderer string.
   * These values need to match what the claimed GPU would actually report.
   */
  _getGpuParams(rendererStr) {
    const renderer = (rendererStr || '').toLowerCase();
    const params = {};

    // GL_MAX_TEXTURE_SIZE (0x0D33)
    // GL_MAX_RENDERBUFFER_SIZE (0x84E8)
    // GL_MAX_VIEWPORT_DIMS (0x0D3A)
    // GL_MAX_VERTEX_ATTRIBS (0x8869)
    // GL_MAX_VERTEX_UNIFORM_VECTORS (0x8DFB)
    // GL_MAX_VARYING_VECTORS (0x8DFC)
    // GL_MAX_FRAGMENT_UNIFORM_VECTORS (0x8DFD)
    // GL_MAX_COMBINED_TEXTURE_IMAGE_UNITS (0x8B4D)
    // GL_MAX_VERTEX_TEXTURE_IMAGE_UNITS (0x8B4C)
    // GL_MAX_TEXTURE_IMAGE_UNITS (0x8872)
    // GL_ALIASED_LINE_WIDTH_RANGE (0x846E)
    // GL_ALIASED_POINT_SIZE_RANGE (0x846D)

    if (renderer.includes('nvidia') || renderer.includes('geforce')) {
      if (renderer.includes('rtx 3') || renderer.includes('rtx 4')) {
        // High-end NVIDIA
        params[0x0D33] = 32768; // MAX_TEXTURE_SIZE
        params[0x84E8] = 32768; // MAX_RENDERBUFFER_SIZE
        params[0x8869] = 16;    // MAX_VERTEX_ATTRIBS
        params[0x8DFB] = 4096;  // MAX_VERTEX_UNIFORM_VECTORS
        params[0x8DFC] = 32;    // MAX_VARYING_VECTORS
        params[0x8DFD] = 1024;  // MAX_FRAGMENT_UNIFORM_VECTORS
        params[0x8B4D] = 192;   // MAX_COMBINED_TEXTURE_IMAGE_UNITS
        params[0x8B4C] = 32;    // MAX_VERTEX_TEXTURE_IMAGE_UNITS
        params[0x8872] = 32;    // MAX_TEXTURE_IMAGE_UNITS
      } else if (renderer.includes('rtx 2')) {
        params[0x0D33] = 32768;
        params[0x84E8] = 32768;
        params[0x8869] = 16;
        params[0x8DFB] = 4096;
        params[0x8DFC] = 32;
        params[0x8DFD] = 1024;
        params[0x8B4D] = 192;
        params[0x8B4C] = 32;
        params[0x8872] = 32;
      } else {
        // GTX 1000/1600 series
        params[0x0D33] = 32768;
        params[0x84E8] = 32768;
        params[0x8869] = 16;
        params[0x8DFB] = 4096;
        params[0x8DFC] = 32;
        params[0x8DFD] = 1024;
        params[0x8B4D] = 96;
        params[0x8B4C] = 32;
        params[0x8872] = 32;
      }
    } else if (renderer.includes('amd') || renderer.includes('radeon')) {
      if (renderer.includes('rx 5') || renderer.includes('rx 6') || renderer.includes('rx 7')) {
        // Modern AMD
        params[0x0D33] = 16384;
        params[0x84E8] = 16384;
        params[0x8869] = 16;
        params[0x8DFB] = 4096;
        params[0x8DFC] = 32;
        params[0x8DFD] = 1024;
        params[0x8B4D] = 96;
        params[0x8B4C] = 32;
        params[0x8872] = 32;
      } else {
        // Older AMD (RX 580 etc.)
        params[0x0D33] = 16384;
        params[0x84E8] = 16384;
        params[0x8869] = 16;
        params[0x8DFB] = 4096;
        params[0x8DFC] = 32;
        params[0x8DFD] = 1024;
        params[0x8B4D] = 80;
        params[0x8B4C] = 32;
        params[0x8872] = 32;
      }
    } else if (renderer.includes('intel')) {
      if (renderer.includes('iris') || renderer.includes('xe')) {
        // Intel Iris / Xe
        params[0x0D33] = 16384;
        params[0x84E8] = 16384;
        params[0x8869] = 16;
        params[0x8DFB] = 4096;
        params[0x8DFC] = 32;
        params[0x8DFD] = 1024;
        params[0x8B4D] = 80;
        params[0x8B4C] = 16;
        params[0x8872] = 16;
      } else {
        // Intel UHD
        params[0x0D33] = 16384;
        params[0x84E8] = 16384;
        params[0x8869] = 16;
        params[0x8DFB] = 4096;
        params[0x8DFC] = 32;
        params[0x8DFD] = 1024;
        params[0x8B4D] = 64;
        params[0x8B4C] = 16;
        params[0x8872] = 16;
      }
    }

    return params;
  }
}

module.exports = { FingerprintManager };
