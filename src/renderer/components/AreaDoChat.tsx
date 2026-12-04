import type { Mensagem } from '../features/layout/dadosDeExemplo'
import Avatar from './Avatar'

type AreaDoChatProps = {
  nomeDoCanal: string
  mensagens: Mensagem[]
}

// Parte central: título do canal, mensagens e a caixa para escrever.
export default function AreaDoChat({ nomeDoCanal, mensagens }: AreaDoChatProps) {
  return (
    <main className="flex min-w-0 flex-1 flex-col bg-fundo-chat">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-borda px-4 font-semibold">
        <span className="text-texto-apagado">#</span>
        {nomeDoCanal}
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {mensagens.map((mensagem) => (
          <div key={mensagem.id} className="flex gap-3">
            <Avatar nome={mensagem.autor} />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-destaque-texto">{mensagem.autor}</span>
                <span className="text-xs text-texto-apagado">{mensagem.horario}</span>
              </div>
              <p className="select-text">{mensagem.texto}</p>
            </div>
          </div>
        ))}
      </div>

      <form className="p-4 pt-0" onSubmit={(evento) => evento.preventDefault()}>
        <input
          type="text"
          placeholder={`Conversar em #${nomeDoCanal}`}
          className="w-full rounded-lg bg-fundo-hover px-4 py-3 text-texto placeholder:text-texto-apagado outline-none focus:ring-2 focus:ring-destaque"
        />
      </form>
    </main>
  )
}
