import type { Canal } from '../lib/canais'

type AreaDoChatProps = {
  /** null quando nenhum canal está selecionado. */
  canal: Canal | null
}

// Parte central. O chat de verdade entra na Etapa 4; por enquanto mostra só o canal.
export default function AreaDoChat({ canal }: AreaDoChatProps) {
  return (
    <main className="flex min-w-0 flex-1 flex-col bg-fundo-chat">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-borda px-4 font-semibold">
        {canal && (
          <>
            <span className="text-texto-apagado">{canal.tipo === 'texto' ? '#' : '🔊'}</span>
            <span className="truncate">{canal.nome}</span>
          </>
        )}
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
        {canal ? (
          <>
            <p className="text-2xl font-bold">
              {canal.tipo === 'texto' ? '#' : '🔊'} {canal.nome}
            </p>
            <p className="text-texto-apagado">
              Em breve: {canal.tipo === 'texto' ? 'as mensagens deste canal' : 'a chamada de voz'} aparecem aqui.
            </p>
          </>
        ) : (
          <p className="text-texto-apagado">Escolha um canal na lista ao lado.</p>
        )}
      </div>
    </main>
  )
}
