// Etapa 5 — Compartilhamento de tela no Electron (processo principal).
//
// Como funciona:
//   1. A interface pede a lista de telas e janelas (listarFontes) e mostra para a pessoa escolher.
//   2. A pessoa escolhe; a interface avisa qual foi (escolherFonte).
//   3. A interface liga o compartilhamento (o LiveKit chama getDisplayMedia por baixo).
//      O Electron pergunta aqui "qual tela?", e a resposta é a fonte escolhida no passo 2.
//      No Windows, o áudio do sistema vai junto ("loopback").
//
// Segurança (revisão: lokyuss): só aceita pedidos da janela do próprio app, e só aceita
// ids que vieram da última lista entregue à interface. A escolha vale por 1 minuto e é
// usada uma vez só.
import { BrowserWindow, desktopCapturer, ipcMain, session } from 'electron'
import type { DesktopCapturerSource, IpcMainInvokeEvent } from 'electron'
import { CANAIS_IPC, type FonteDeTela } from '../preload/api'

const VALIDADE_DA_ESCOLHA_MS = 60_000

let ultimasFontes = new Map<string, DesktopCapturerSource>()
let escolha: { fonte: DesktopCapturerSource; ate: number } | null = null

function pedidoDoApp(evento: IpcMainInvokeEvent): boolean {
  const janela = BrowserWindow.fromWebContents(evento.sender)
  return janela !== null && evento.senderFrame === evento.sender.mainFrame
}

async function listarFontes(evento: IpcMainInvokeEvent): Promise<FonteDeTela[]> {
  if (!pedidoDoApp(evento)) throw new Error('Pedido recusado.')

  const fontes = await desktopCapturer.getSources({
    types: ['screen', 'window'],
    thumbnailSize: { width: 320, height: 180 },
    fetchWindowIcons: false
  })
  ultimasFontes = new Map(fontes.map((f) => [f.id, f]))

  return fontes.map((f) => ({
    id: f.id,
    nome: f.name,
    tipo: f.id.startsWith('screen:') ? 'tela' : 'janela',
    miniatura: f.thumbnail.toDataURL()
  }))
}

function escolherFonte(evento: IpcMainInvokeEvent, id: unknown): void {
  if (!pedidoDoApp(evento)) throw new Error('Pedido recusado.')
  if (typeof id !== 'string') throw new Error('Fonte inválida.')
  const fonte = ultimasFontes.get(id)
  if (!fonte) throw new Error('Essa tela ou janela não está mais disponível. Escolha de novo.')
  escolha = { fonte, ate: Date.now() + VALIDADE_DA_ESCOLHA_MS }
}

/** Chame uma vez, depois que o app estiver pronto (app.whenReady). */
export function prepararCompartilhamentoDeTela(): void {
  ipcMain.handle(CANAIS_IPC.listarFontes, listarFontes)
  ipcMain.handle(CANAIS_IPC.escolherFonte, escolherFonte)

  session.defaultSession.setDisplayMediaRequestHandler((_pedido, responder) => {
    const atual = escolha
    escolha = null // usa uma vez só

    if (!atual || Date.now() > atual.ate) {
      // Sem escolha válida: recusa. A interface deve chamar escolherFonte antes.
      responder({})
      return
    }

    responder({
      video: atual.fonte,
      // Áudio do sistema ("o que está tocando no PC") só existe no Windows.
      ...(process.platform === 'win32' ? { audio: 'loopback' as const } : {})
    })
  })
}
