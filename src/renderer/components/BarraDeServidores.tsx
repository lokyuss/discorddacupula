import type { Servidor } from '../features/layout/dadosDeExemplo'

type BarraDeServidoresProps = {
  servidores: Servidor[]
  servidorAtivoId: string
}

// Coluna fina da esquerda com um botão para cada servidor.
export default function BarraDeServidores({ servidores, servidorAtivoId }: BarraDeServidoresProps) {
  return (
    <nav className="flex w-[72px] shrink-0 flex-col items-center gap-2 bg-fundo-escuro py-3">
      {servidores.map((servidor) => {
        const ativo = servidor.id === servidorAtivoId
        return (
          <button
            key={servidor.id}
            title={servidor.nome}
            className={`flex h-12 w-12 items-center justify-center font-semibold transition-all ${
              ativo
                ? 'rounded-2xl bg-destaque text-fundo-escuro'
                : 'rounded-full bg-fundo-chat text-texto hover:rounded-2xl hover:bg-destaque-forte hover:text-fundo-escuro'
            }`}
          >
            {servidor.sigla}
          </button>
        )
      })}
      <div className="my-1 h-px w-8 bg-borda" />
      <button
        title="Criar servidor"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-fundo-chat text-2xl text-destaque transition-all hover:rounded-2xl hover:bg-destaque hover:text-fundo-escuro"
      >
        +
      </button>
    </nav>
  )
}
