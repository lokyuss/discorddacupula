// Etapa 6 — Quem está online (Supabase Realtime Presence; não usa tabela).
//
// Uso:
//   const presenca = await ficarOnline()            // ao fazer login
//   presenca.aoMudar((online) => ...)               // Map: id do usuário -> 'online' | 'ausente'
//   await presenca.mudarStatus('ausente')           // ex.: janela minimizada há um tempo
//   await presenca.sair()                           // ao fazer logout
//
// Quem não aparece no Map está offline.
// SEGURANÇA (lokyuss): hoje o canal de presença é público para quem está logado
// (cada um anuncia só o próprio id e status). Dá para restringir com "Realtime
// Authorization" (canais privados) se quiser.
import { supabase } from './supabase'

export type StatusOnline = 'online' | 'ausente'

export type Presenca = {
  /** Chama `callback` com quem está online agora e a cada mudança. Devolve função para parar. */
  aoMudar(callback: (online: Map<string, StatusOnline>) => void): () => void
  mudarStatus(status: StatusOnline): Promise<void>
  sair(): Promise<void>
}

type Estado = { status: StatusOnline }

/** Anuncia que você está online e passa a acompanhar os outros. Chame uma vez, depois do login. */
export async function ficarOnline(statusInicial: StatusOnline = 'online'): Promise<Presenca> {
  const { data } = await supabase.auth.getSession()
  const meuId = data.session?.user.id
  if (!meuId) throw new Error('Você precisa estar logado.')

  let status = statusInicial
  let online = new Map<string, StatusOnline>()
  const ouvintes = new Set<(online: Map<string, StatusOnline>) => void>()

  const canal = supabase.channel('presenca:geral', { config: { presence: { key: meuId } } })

  canal.on('presence', { event: 'sync' }, () => {
    const estado = canal.presenceState<Estado>()
    const novo = new Map<string, StatusOnline>()
    for (const [id, conexoes] of Object.entries(estado)) {
      // A mesma pessoa pode estar em mais de um PC: online se estiver online em algum.
      novo.set(id, conexoes.some((c) => c.status === 'online') ? 'online' : 'ausente')
    }
    online = novo
    ouvintes.forEach((ouvinte) => ouvinte(new Map(online)))
  })

  await new Promise<void>((resolve, reject) => {
    canal.subscribe((situacao) => {
      if (situacao === 'SUBSCRIBED') {
        void canal.track({ status }).then(() => resolve())
      } else if (situacao === 'CHANNEL_ERROR' || situacao === 'TIMED_OUT') {
        reject(new Error('Não foi possível conectar ao status online.'))
      }
    })
  })

  return {
    aoMudar(callback) {
      ouvintes.add(callback)
      callback(new Map(online))
      return () => {
        ouvintes.delete(callback)
      }
    },
    async mudarStatus(novoStatus) {
      status = novoStatus
      await canal.track({ status })
    },
    async sair() {
      await canal.untrack()
      await supabase.removeChannel(canal)
    }
  }
}
