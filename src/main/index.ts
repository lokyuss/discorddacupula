// Processo principal do Electron: cria a janela do app.
import { app, BrowserWindow, shell } from 'electron'
import { join } from 'path'
import { prepararCompartilhamentoDeTela } from './compartilharTela'
import { ehEnderecoDoApp } from './enderecoDoApp'

function criarJanela(): void {
  const janela = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 940,
    minHeight: 560,
    backgroundColor: '#0f1115',
    title: 'Cúpula',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      // Segurança: a interface não acessa o Node/sistema diretamente.
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  // Links externos abrem no navegador, nunca numa janela nova do app.
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })

  // Segurança: a janela do app nunca sai do app. Um link clicado (ex.: numa mensagem)
  // abre no navegador; um site de fora nunca carrega aqui com acesso à ponte window.cupula.
  janela.webContents.on('will-navigate', (evento, url) => {
    if (ehEnderecoDoApp(url)) return
    evento.preventDefault()
    if (url.startsWith('https://')) shell.openExternal(url)
  })
  janela.webContents.on('will-redirect', (evento, url) => {
    if (!ehEnderecoDoApp(url)) evento.preventDefault()
  })
  // Nada de <webview> (uma "janela dentro da janela" que poderia carregar sites).
  janela.webContents.on('will-attach-webview', (evento) => evento.preventDefault())

  if (process.env['ELECTRON_RENDERER_URL']) {
    janela.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    janela.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  prepararCompartilhamentoDeTela()
  criarJanela()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) criarJanela()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
