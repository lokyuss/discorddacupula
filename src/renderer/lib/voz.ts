// Etapa 5 — Voz e compartilhamento de tela.
// Funções combinadas em docs/COMBINADOS.md. Todas lançam Error com mensagem em
// português; a interface só precisa mostrar error.message.
//
// Fluxo para a interface:
//   const chamada = await entrarNaVoz(canalId)
//   chamada.aoMudar((participantes) => ...)       // atualizar a tela
//   await chamada.ligarMicrofone(true)
//   // compartilhar tela:
//   const fontes = await listarFontesDeTela()      // mostrar para a pessoa escolher
//   await escolherFonteDeTela(fonteEscolhida.id)
//   await chamada.compartilharTela(true)
//   // ver a tela de alguém:
//   const parar = chamada.mostrarTela(participante.id, elementoVideo)
//   await chamada.sair()
import {
  Room,
  RoomEvent,
  ScreenSharePresets,
  Track,
  type Participant,
  type RemoteTrack,
  type RemoteTrackPublication
} from 'livekit-client'
import type { ApiCupula, FonteDeTela } from '../../preload/api'
import { supabase } from './supabase'

export type { FonteDeTela }

declare global {
  interface Window {
    /** Ponte do Electron (src/preload). Não existe se o app rodar fora do Electron. */
    cupula?: ApiCupula
  }
}

// ---------------------------------------------------------------------------
// Passe para entrar na sala (Edge Function livekit-token)
// ---------------------------------------------------------------------------

export type AcessoDaSala = {
  /** Endereço do servidor LiveKit (wss://...). */
  url: string
  /** Passe válido por 1 hora, só para este canal. */
  token: string
}

/** Pede ao Supabase o passe para entrar no canal de voz. Só funciona para membros do servidor. */
export async function pegarAcessoDaSala(canalId: string): Promise<AcessoDaSala> {
  const { data, error } = await supabase.functions.invoke('livekit-token', {
    body: { canalId }
  })

  if (error) {
    // A função devolve { erro: "mensagem em português" }; tenta mostrar essa mensagem.
    let mensagem = 'Não foi possível entrar no canal de voz.'
    const resposta = (error as { context?: unknown }).context
    if (resposta instanceof Response) {
      try {
        const corpo = (await resposta.json()) as { erro?: string }
        if (corpo.erro) mensagem = corpo.erro
      } catch {
        // resposta sem JSON: fica a mensagem padrão
      }
    }
    throw new Error(mensagem)
  }

  const acesso = data as Partial<AcessoDaSala> | null
  if (!acesso?.url || !acesso.token) throw new Error('Resposta inválida do servidor de voz.')
  return { url: acesso.url, token: acesso.token }
}

// ---------------------------------------------------------------------------
// Escolha da tela (Electron)
// ---------------------------------------------------------------------------

function ponte(): ApiCupula {
  if (!window.cupula) throw new Error('Compartilhar tela só funciona no app Cúpula.')
  return window.cupula
}

/** Telas e janelas que podem ser compartilhadas, com miniatura para mostrar na escolha. */
export async function listarFontesDeTela(): Promise<FonteDeTela[]> {
  return ponte().tela.listarFontes()
}

/** Diz qual tela/janela compartilhar. Chame logo antes de `compartilharTela(true)` (vale 1 minuto). */
export async function escolherFonteDeTela(id: string): Promise<void> {
  await ponte().tela.escolherFonte(id)
}

// ---------------------------------------------------------------------------
// Chamada de voz
// ---------------------------------------------------------------------------

export type Participante = {
  /** Mesmo id do usuário no Supabase. */
  id: string
  nome: string
  falando: boolean
  microfoneLigado: boolean
  compartilhandoTela: boolean
  euMesmo: boolean
}

export type ModoDaTela = 'movimento' | 'detalhe'

export type ChamadaDeVoz = {
  /** Quem está na chamada agora (você primeiro). */
  participantes(): Participante[]
  /** Chama `callback` sempre que algo muda (entrou, saiu, falou, mutou, tela). Devolve função para parar. */
  aoMudar(callback: (participantes: Participante[]) => void): () => void
  /** Chama `callback` quando a chamada cai ou termina. Devolve função para parar. */
  aoDesconectar(callback: () => void): () => void
  ligarMicrofone(ligado: boolean): Promise<void>
  /**
   * Liga/desliga o compartilhamento da tela escolhida em `escolherFonteDeTela`, com o áudio do PC.
   * `modo`: 'movimento' (jogos e vídeos, prioriza fluidez) ou 'detalhe' (textos, prioriza nitidez).
   */
  compartilharTela(ligado: boolean, modo?: ModoDaTela): Promise<void>
  /** Mostra a tela que `participanteId` está compartilhando num <video>. Devolve função para parar. */
  mostrarTela(participanteId: string, video: HTMLVideoElement): () => void
  sair(): Promise<void>
}

function resumir(p: Participant, euMesmo: boolean): Participante {
  return {
    id: p.identity,
    nome: p.name || 'Sem nome',
    falando: p.isSpeaking,
    microfoneLigado: p.isMicrophoneEnabled,
    compartilhandoTela: p.isScreenShareEnabled,
    euMesmo
  }
}

/** Entra no canal de voz. Começa com o microfone desligado. */
export async function entrarNaVoz(canalId: string): Promise<ChamadaDeVoz> {
  const { url, token } = await pegarAcessoDaSala(canalId)

  const sala = new Room({
    adaptiveStream: true, // cada um recebe a tela no tamanho em que está vendo
    dynacast: true, // não envia qualidades que ninguém está assistindo
    publishDefaults: {
      screenShareEncoding: ScreenSharePresets.h1080fps30.encoding,
      screenShareSimulcastLayers: [ScreenSharePresets.h720fps15]
    }
  })

  const ouvintes = new Set<(participantes: Participante[]) => void>()
  const ouvintesDeSaida = new Set<() => void>()
  const elementosDeAudio = new Map<string, HTMLMediaElement[]>()

  function participantes(): Participante[] {
    return [
      resumir(sala.localParticipant, true),
      ...Array.from(sala.remoteParticipants.values()).map((p) => resumir(p, false))
    ]
  }

  function avisar(): void {
    const lista = participantes()
    ouvintes.forEach((ouvinte) => ouvinte(lista))
  }

  // Toca o áudio dos outros (microfone e som da tela) em elementos <audio> escondidos.
  sala.on(RoomEvent.TrackSubscribed, (track: RemoteTrack, publicacao: RemoteTrackPublication) => {
    if (track.kind === Track.Kind.Audio) {
      const elemento = track.attach()
      elemento.style.display = 'none'
      document.body.appendChild(elemento)
      elementosDeAudio.set(publicacao.trackSid, [elemento])
    }
    avisar()
  })
  sala.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack, publicacao: RemoteTrackPublication) => {
    if (track.kind === Track.Kind.Audio) {
      track.detach().forEach((elemento) => elemento.remove())
      elementosDeAudio.delete(publicacao.trackSid)
    }
    avisar()
  })

  sala
    .on(RoomEvent.ParticipantConnected, avisar)
    .on(RoomEvent.ParticipantDisconnected, avisar)
    .on(RoomEvent.ParticipantNameChanged, avisar)
    .on(RoomEvent.TrackPublished, avisar)
    .on(RoomEvent.TrackUnpublished, avisar)
    .on(RoomEvent.TrackMuted, avisar)
    .on(RoomEvent.TrackUnmuted, avisar)
    .on(RoomEvent.LocalTrackPublished, avisar)
    .on(RoomEvent.LocalTrackUnpublished, avisar)
    .on(RoomEvent.ActiveSpeakersChanged, avisar)

  sala.on(RoomEvent.Disconnected, () => {
    elementosDeAudio.forEach((lista) => lista.forEach((elemento) => elemento.remove()))
    elementosDeAudio.clear()
    ouvintesDeSaida.forEach((ouvinte) => ouvinte())
  })

  try {
    await sala.connect(url, token)
  } catch {
    throw new Error('Não foi possível conectar ao servidor de voz. Verifique sua internet.')
  }
  await sala.startAudio().catch(() => undefined)

  return {
    participantes,

    aoMudar(callback) {
      ouvintes.add(callback)
      callback(participantes())
      return () => {
        ouvintes.delete(callback)
      }
    },

    aoDesconectar(callback) {
      ouvintesDeSaida.add(callback)
      return () => {
        ouvintesDeSaida.delete(callback)
      }
    },

    async ligarMicrofone(ligado) {
      try {
        await sala.localParticipant.setMicrophoneEnabled(ligado)
      } catch {
        throw new Error('Não foi possível usar o microfone. Veja se ele está conectado e liberado.')
      } finally {
        avisar()
      }
    },

    async compartilharTela(ligado, modo = 'movimento') {
      try {
        await sala.localParticipant.setScreenShareEnabled(ligado, {
          audio: {
            // Som do PC (música, jogo, vídeo): sem os filtros feitos para voz.
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          },
          resolution: ScreenSharePresets.h1080fps30.resolution,
          contentHint: modo === 'movimento' ? 'motion' : 'detail'
        })
      } catch {
        throw new Error(
          ligado
            ? 'Não foi possível compartilhar. Escolha a tela ou janela de novo e tente outra vez.'
            : 'Não foi possível parar o compartilhamento.'
        )
      } finally {
        avisar()
      }
    },

    mostrarTela(participanteId, video) {
      const participante =
        participanteId === sala.localParticipant.identity
          ? sala.localParticipant
          : sala.getParticipantByIdentity(participanteId)
      const trilha = participante?.getTrackPublication(Track.Source.ScreenShare)?.videoTrack
      if (!trilha) return () => undefined
      trilha.attach(video)
      return () => {
        trilha.detach(video)
      }
    },

    async sair() {
      await sala.disconnect()
    }
  }
}
