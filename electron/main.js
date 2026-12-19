import { app, BrowserWindow, Menu, net, protocol, shell } from 'electron'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = path.join(import.meta.dirname, '..', 'dist')

// its own address instead of file://, so saved preferences and modules work like on the website
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

function serveFile(request) {
  const { pathname } = new URL(request.url)
  const file = path.join(DIST, decodeURIComponent(pathname === '/' ? '/index.html' : pathname))
  if (!file.startsWith(DIST + path.sep)) return new Response(null, { status: 403 })
  return net.fetch(pathToFileURL(file).toString())
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1000,
    minHeight: 640,
    backgroundColor: '#0f1117',
    show: false,
  })
  window.once('ready-to-show', () => {
    window.maximize()
    window.show()
  })

  // links to the outside open in the normal browser
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('before-input-event', (event, { type, key }) => {
    if (type !== 'keyDown' || key !== 'F11') return
    window.setFullScreen(!window.isFullScreen())
    event.preventDefault()
  })

  window.loadURL('app://settings-lab/')
}

Menu.setApplicationMenu(null)
app.whenReady().then(() => {
  protocol.handle('app', serveFile)
  createWindow()
})
app.on('window-all-closed', () => app.quit())
