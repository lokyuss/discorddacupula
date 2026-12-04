import type { Canal } from '../../lib/canais'
import Aviso from '../auth/Aviso'
import { useMensagens, type Eu } from './useMensagens'
import ListaDeMensagens from './ListaDeMensagens'
import CaixaDeEnvio from './CaixaDeEnvio'

type ChatDoCanalProps = {
  canal: Canal
  eu: Eu
}

// Chat de um canal de TEXTO: título, mensagens (ao vivo) e caixa de envio.
// Use com key={canal.id} para começar do zero ao trocar de canal.
export default function ChatDoCanal({ canal, eu }: ChatDoCanalProps) {
  const chat = useMensagens(canal.id)

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-fundo-chat">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-borda px-4 font-semibold">
        <span className="text-texto-apagado">#</span>
        <span className="truncate">{canal.nome}</span>
      </header>
      {chat.erro && (
        <div className="px-4 pt-3">
          <Aviso tipo="erro" texto={chat.erro} />
        </div>
      )}
      <ListaDeMensagens
        itens={chat.itens}
        eu={eu}
        nomeDoCanal={canal.nome}
        carregandoInicio={chat.carregandoInicio}
        carregandoAntigas={chat.carregandoAntigas}
        temMaisAntigas={chat.temMaisAntigas}
        carregarAntigas={chat.carregarAntigas}
        tentarDeNovo={chat.tentarDeNovo}
        descartar={chat.descartar}
      />
      <CaixaDeEnvio nomeDoCanal={canal.nome} aoEnviar={chat.enviar} />
    </main>
  )
}
