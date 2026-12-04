import { useCallback, useEffect, useRef, useState } from 'react'
import { entrarNaVoz, type ChamadaDeVoz, type Participante } from '../../lib/voz'
import type { Canal } from '../../lib/canais'

export type EstadoDaChamada =
  | { tipo: 'fora' }
  | { tipo: 'conectando'; canal: Canal }
  | { tipo: 'conectada'; canal: Canal; chamada: ChamadaDeVoz }

export type Voz = {
  estado: EstadoDaChamada
  participantes: Participante[]
  /** Erro ao entrar, com o canal em que aconteceu. */
  erro: { canalId: string; texto: string } | null
  /** Aviso de quando a chamada caiu sozinha. */
  aviso: string
  entrar: (canal: Canal) => Promise<void>
  sair: () => Promise<void>
}

/**
 * A chamada de voz do app (uma por vez). Fica no App, para a pessoa continuar na
 * chamada enquanto lê os canais de texto ou troca de servidor.
 */
export function useChamada(): Voz {
  const [estado, setEstado] = useState<EstadoDaChamada>({ tipo: 'fora' })
  const [participantes, setParticipantes] = useState<Participante[]>([])
  const [erro, setErro] = useState<Voz['erro']>(null)
  const [aviso, setAviso] = useState('')

  /** A chamada de agora (ou a que está conectando). */
  const atual = useRef<{ canalId: string; chamada?: ChamadaDeVoz; pararDeOuvir?: () => void } | null>(null)
  /** Cada tentativa de entrar ganha um número; se mudar no meio, a tentativa velha desiste. */
  const tentativa = useRef(0)

  const sair = useCallback(async () => {
    tentativa.current += 1
    const anterior = atual.current
    atual.current = null
    setEstado({ tipo: 'fora' })
    setParticipantes([])
    if (anterior?.chamada) {
      // Para de ouvir ANTES de sair, para não mostrar "a chamada caiu" quando foi de propósito.
      anterior.pararDeOuvir?.()
      await anterior.chamada.sair().catch(() => undefined)
    }
  }, [])

  const entrar = useCallback(
    async (canal: Canal) => {
      if (atual.current?.canalId === canal.id) return // já está (ou entrando) nesse canal
      await sair() // sai da chamada anterior direito
      const minha = ++tentativa.current
      atual.current = { canalId: canal.id }
      setErro(null)
      setAviso('')
      setEstado({ tipo: 'conectando', canal })

      try {
        const chamada = await entrarNaVoz(canal.id)
        if (tentativa.current !== minha) {
          // Enquanto conectava, a pessoa saiu ou foi para outro canal.
          await chamada.sair().catch(() => undefined)
          return
        }
        const pararMudancas = chamada.aoMudar(setParticipantes)
        const pararQueda = chamada.aoDesconectar(() => {
          if (atual.current?.chamada !== chamada) return
          pararMudancas()
          pararQueda()
          atual.current = null
          setEstado({ tipo: 'fora' })
          setParticipantes([])
          setAviso('A chamada caiu. Clique em "Entrar na chamada" para voltar.')
        })
        atual.current = {
          canalId: canal.id,
          chamada,
          pararDeOuvir: () => {
            pararMudancas()
            pararQueda()
          }
        }
        setEstado({ tipo: 'conectada', canal, chamada })
      } catch (falha) {
        if (tentativa.current !== minha) return
        atual.current = null
        setEstado({ tipo: 'fora' })
        setErro({
          canalId: canal.id,
          texto: falha instanceof Error ? falha.message : 'Não foi possível entrar no canal de voz.'
        })
      }
    },
    [sair]
  )

  // Ao fechar o app (ou recarregar), sai da chamada direito.
  useEffect(() => {
    function aoFechar() {
      void atual.current?.chamada?.sair()
    }
    window.addEventListener('beforeunload', aoFechar)
    return () => {
      window.removeEventListener('beforeunload', aoFechar)
      aoFechar()
    }
  }, [])

  return { estado, participantes, erro, aviso, entrar, sair }
}
