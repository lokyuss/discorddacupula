import { useCallback, useEffect, useRef, useState } from 'react'
import {
  enviarMensagem,
  listarMensagens,
  ouvirMensagens,
  LIMITE_PADRAO,
  type Mensagem
} from '../../lib/mensagens'

/** Uma mensagem na tela: confirmada pelo servidor, ou ainda só no app (enviando/erro). */
export type ItemDoChat =
  | { tipo: 'confirmada'; chave: string; mensagem: Mensagem }
  | {
      tipo: 'pendente'
      chave: string
      conteudo: string
      criadoEm: string
      estado: 'enviando' | 'erro'
      erro?: string
    }

export type Eu = { id: string; nome: string; avatarUrl: string | null }

/** Junta mensagens sem repetir (pelo id) e em ordem de data. */
function juntar(atuais: Mensagem[], novas: Mensagem[]): Mensagem[] {
  const porId = new Map(atuais.map((m) => [m.id, m]))
  for (const m of novas) porId.set(m.id, m)
  return [...porId.values()].sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))
}

let contador = 0
function chaveLocal(): string {
  contador += 1
  return `local-${Date.now()}-${contador}`
}

/**
 * Toda a lógica do chat de um canal de texto:
 * histórico (com "carregar mais antigas"), tempo real e envio com "enviando…".
 */
export function useMensagens(canalId: string) {
  const [mensagens, setMensagens] = useState<Mensagem[]>([])
  const [pendentes, setPendentes] = useState<Extract<ItemDoChat, { tipo: 'pendente' }>[]>([])
  const [carregandoInicio, setCarregandoInicio] = useState(true)
  const [carregandoAntigas, setCarregandoAntigas] = useState(false)
  const [temMaisAntigas, setTemMaisAntigas] = useState(false)
  const [erro, setErro] = useState('')
  // Canal atual, para ignorar respostas que chegam depois de trocar de canal.
  const canalAtual = useRef(canalId)

  useEffect(() => {
    canalAtual.current = canalId
    setMensagens([])
    setPendentes([])
    setCarregandoInicio(true)
    setCarregandoAntigas(false)
    setTemMaisAntigas(false)
    setErro('')

    // Começa a ouvir ANTES de carregar, para não perder nada que chegue no meio.
    const pararDeOuvir = ouvirMensagens(canalId, (nova) => {
      if (canalAtual.current !== canalId) return
      setMensagens((antes) => juntar(antes, [nova]))
    })

    listarMensagens(canalId)
      .then((lista) => {
        if (canalAtual.current !== canalId) return
        setMensagens((antes) => juntar(antes, lista))
        setTemMaisAntigas(lista.length >= LIMITE_PADRAO)
      })
      .catch((falha) => {
        if (canalAtual.current === canalId) {
          setErro(falha instanceof Error ? falha.message : 'Erro ao carregar as mensagens.')
        }
      })
      .finally(() => {
        if (canalAtual.current === canalId) setCarregandoInicio(false)
      })

    // Ao trocar de canal ou fechar: para de ouvir o canal antigo.
    return pararDeOuvir
  }, [canalId])

  const carregarAntigas = useCallback(async () => {
    if (carregandoAntigas || !temMaisAntigas || mensagens.length === 0) return
    const canal = canalId
    setCarregandoAntigas(true)
    try {
      const lista = await listarMensagens(canal, { antesDe: mensagens[0].criadoEm })
      if (canalAtual.current !== canal) return
      setMensagens((antes) => juntar(antes, lista))
      setTemMaisAntigas(lista.length >= LIMITE_PADRAO)
    } catch (falha) {
      if (canalAtual.current === canal) {
        setErro(falha instanceof Error ? falha.message : 'Erro ao carregar mensagens antigas.')
      }
    } finally {
      if (canalAtual.current === canal) setCarregandoAntigas(false)
    }
  }, [canalId, carregandoAntigas, temMaisAntigas, mensagens])

  /** Manda a mensagem do pendente `chave` (primeira vez ou "tentar de novo"). */
  const mandar = useCallback(
    async (chave: string, conteudo: string) => {
      const canal = canalId
      try {
        const confirmada = await enviarMensagem(canal, conteudo)
        if (canalAtual.current !== canal) return
        setMensagens((antes) => juntar(antes, [confirmada]))
        setPendentes((antes) => antes.filter((p) => p.chave !== chave))
      } catch (falha) {
        if (canalAtual.current !== canal) return
        const texto = falha instanceof Error ? falha.message : 'Não foi possível enviar.'
        setPendentes((antes) =>
          antes.map((p) => (p.chave === chave ? { ...p, estado: 'erro', erro: texto } : p))
        )
      }
    },
    [canalId]
  )

  const enviar = useCallback(
    (texto: string) => {
      const conteudo = texto.trim()
      if (!conteudo) return
      const chave = chaveLocal()
      setPendentes((antes) => [
        ...antes,
        { tipo: 'pendente', chave, conteudo, criadoEm: new Date().toISOString(), estado: 'enviando' }
      ])
      void mandar(chave, conteudo)
    },
    [mandar]
  )

  const tentarDeNovo = useCallback(
    (chave: string) => {
      const pendente = pendentes.find((p) => p.chave === chave)
      if (!pendente) return
      setPendentes((antes) =>
        antes.map((p) => (p.chave === chave ? { ...p, estado: 'enviando', erro: undefined } : p))
      )
      void mandar(chave, pendente.conteudo)
    },
    [pendentes, mandar]
  )

  const descartar = useCallback((chave: string) => {
    setPendentes((antes) => antes.filter((p) => p.chave !== chave))
  }, [])

  // Confirmadas primeiro (em ordem de data); as pendentes sempre no fim.
  const itens: ItemDoChat[] = [
    ...mensagens.map((m) => ({ tipo: 'confirmada' as const, chave: m.id, mensagem: m })),
    ...pendentes
  ]

  return {
    itens,
    carregandoInicio,
    carregandoAntigas,
    temMaisAntigas,
    erro,
    carregarAntigas,
    enviar,
    tentarDeNovo,
    descartar
  }
}
