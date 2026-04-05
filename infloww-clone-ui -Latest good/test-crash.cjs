const { app, BrowserView } = require('electron');
const fs = require('fs');

fs.writeFileSync('crash-log.txt', 'START\n');

app.whenReady().then(async () => {
  fs.appendFileSync('crash-log.txt', 'READY\n');
  const view = new BrowserView();
  const fm = require('./electron/fingerprintManager.cjs');
  const fp = new fm.FingerprintManager();
  
  try {
    await view.webContents.executeJavaScript('console.log(1);', true);
    fs.appendFileSync('crash-log.txt', 'PART 1 SUCCESS\n');
  } catch (e) {}

  try {
    const s = `
        const navigatorOverrides = {
          platform: 'Win32',
          vendor: 'Google Inc.',
          hardwareConcurrency: 8,
          deviceMemory: 8,
          maxTouchPoints: 0,
          language: ["en-US","en"][0],
          languages: ["en-US","en"],
        };
        for (const [key, value] of Object.entries(navigatorOverrides)) {
          Object.defineProperty(Navigator.prototype, key, { get: () => value });
        }
    `;
    await view.webContents.executeJavaScript(s, true);
    fs.appendFileSync('crash-log.txt', 'PART 2 SUCCESS\n');
  } catch (e) {}

  try {
    const s3 = `
      if (typeof navigator !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const origEnumerate = MediaDevices.prototype.enumerateDevices;
      }
    `;
    await view.webContents.executeJavaScript(s3, true);
    fs.appendFileSync('crash-log.txt', 'PART 3 SUCCESS\n');
  } catch (e) {}

  fs.appendFileSync('crash-log.txt', 'TESTING FULL SCRIPT\n');
  const script = fp._buildScript({});
  try {
    await view.webContents.executeJavaScript(script, true);
    fs.appendFileSync('crash-log.txt', 'FULL SCRIPT SUCCESS\n');
  } catch (e) {
    fs.appendFileSync('crash-log.txt', 'FULL SCRIPT FAIL\n');
  }

  app.quit();
});
