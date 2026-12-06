/**
 * electron/main.js — Desktop app (Windows, macOS, Linux).
 *
 * Opens the same web app from /www in a native window. The web page has no
 * access to Node.js or your files (sandboxed), which keeps it secure.
 */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

// Let tap sounds play from the very first key press, without needing a click first.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

/** Creates the main TapCount window. */
function createMainWindow() {
  const window = new BrowserWindow({
    width: 440,
    height: 760,
    minWidth: 340,
    minHeight: 480,
    title: 'TapCount',
    backgroundColor: '#0f1115', // matches the default theme, avoids a white flash
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  window.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  window.once('ready-to-show', () => window.show());

  // Any external link opens in the normal browser, never inside the app.
  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event) => event.preventDefault());

  return window;
}

/** Only one TapCount window at a time — a second launch focuses the first. */
function ensureSingleInstance() {
  if (!app.requestSingleInstanceLock()) {
    app.quit();
    return false;
  }
  app.on('second-instance', () => {
    const [existing] = BrowserWindow.getAllWindows();
    if (existing) {
      if (existing.isMinimized()) existing.restore();
      existing.focus();
    }
  });
  return true;
}

if (ensureSingleInstance()) {
  app.whenReady().then(() => {
    // macOS keeps a minimal menu (needed for Cmd+Q, copy/paste); others get none.
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);

    createMainWindow();

    // macOS: clicking the dock icon re-opens a window.
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });

  // Quit when all windows close (except on macOS, where apps stay in the dock).
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
