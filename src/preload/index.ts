// Ponte segura entre o Electron e a interface.
// Expõe só o necessário em window.cupula; a interface não acessa o Node/sistema direto.
import { contextBridge, ipcRenderer } from 'electron'
import { CANAIS_IPC, type ApiCupula } from './api'

const api: ApiCupula = {
  tela: {
    listarFontes: () => ipcRenderer.invoke(CANAIS_IPC.listarFontes),
    escolherFonte: (id: string) => ipcRenderer.invoke(CANAIS_IPC.escolherFonte, id)
  }
}

contextBridge.exposeInMainWorld('cupula', api)
