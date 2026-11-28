const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('worldClock', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  onSettings: cb => ipcRenderer.on('settings:changed', (_e, s) => cb(s)),
  showMenu: () => ipcRenderer.send('menu:show'),
  dragStart: (x, y) => ipcRenderer.send('drag:start', x, y),
  dragMove: (x, y) => ipcRenderer.send('drag:move', x, y),
  dragEnd: () => ipcRenderer.send('drag:end'),
  resize: (w, h) => ipcRenderer.send('window:resize', w, h),
  getCatalog: () => ipcRenderer.invoke('catalog:get'),
  addCity: city => ipcRenderer.invoke('city:add', city),
  cancelDialog: () => ipcRenderer.send('dialog:cancel'),
  tipShow: (text, left) => ipcRenderer.send('tip:show', text, left),
  tipHide: () => ipcRenderer.send('tip:hide'),
  tipSize: (w, h) => ipcRenderer.send('tip:size', w, h),
  onTipText: cb => ipcRenderer.on('tip:text', (_e, t) => cb(t))
});