const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Crisis management
  showCrisisNotification: (data) => ipcRenderer.invoke('show-crisis-notification', data),
  
  // Health data synchronization
  syncHealthData: (data) => ipcRenderer.invoke('sync-health-data', data),
  
  // Navigation
  onNavigateTo: (callback) => ipcRenderer.on('navigate-to', callback),
  
  // Preferences
  onOpenPreferences: (callback) => ipcRenderer.on('open-preferences', callback),
  
  // Platform detection
  platform: process.platform,
  
  // Version info
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  },
  
  // App metadata
  app: {
    name: 'NeuroBridge',
    version: '1.0.0',
    company: 'InnovIA Technologies'
  }
});

// Remove the loading screen once the page is ready
window.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector, text) => {
    const element = document.getElementById(selector);
    if (element) element.innerText = text;
  };

  for (const dependency of ['chrome', 'node', 'electron']) {
    replaceText(`${dependency}-version`, process.versions[dependency]);
  }
});