import type { Canal } from '../../lib/canais'
import Aviso from '../auth/Aviso'
import TelaDaChamada from './TelaDaChamada'
import type { Voz } from './useChamada'

type AreaDaVozProps = {
  canal: Canal
  voz: Voz
  avatares: Map<string, string | null>
}

// Parte central quando um canal de VOZ está selecionado.
export default function AreaDaVoz({ canal, voz, avatares }: AreaDaVozProps) {
  const { estado } = voz
  const nesteCanal = estado.tipo !== 'fora' && estado.canal.id === canal.id
  const erro = voz.erro?.canalId === canal.id ? voz.erro.texto : ''

  let conteudo
  if (nesteCanal && estado.tipo === 'conectada') {
    conteudo = (
      <TelaDaChamada
        chamada={estado.chamada}
        participantes={voz.participantes}
        avatares={avatares}
        aoSair={() => void voz.sair()}
      />
    )
  } else if (nesteCanal) {
    conteudo = (
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-borda border-t-destaque" />
        <p className="text-texto-apagado">Conectando…</p>
      </div>
    )
  } else {
    conteudo = (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
        <p className="text-2xl font-bold">🔊 {canal.nome}</p>
        {erro && <Aviso tipo="erro" texto={erro} />}
        {!erro && voz.aviso && <Aviso tipo="info" texto={voz.aviso} />}
        {estado.tipo !== 'fora' && (
          <p className="text-sm text-texto-apagado">
            Você está em outra chamada ({estado.canal.nome}). Entrar aqui sai da outra.
          </p>
        )}
        <button
          type="button"
          onClick={() => void voz.entrar(canal)}
          className="rounded bg-destaque px-6 py-2 font-semibold text-texto-no-destaque hover:bg-destaque-forte"
        >
          {erro ? 'Tentar de novo' : 'Entrar na chamada'}
        </button>
      </div>
    )
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-fundo-chat">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-borda px-4 font-semibold">
        <span className="text-texto-apagado">🔊</span>
        <span className="truncate">{canal.nome}</span>
      </header>
      {conteudo}
    </main>
  )
}
