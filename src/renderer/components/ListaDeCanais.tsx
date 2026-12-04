import type { ReactNode } from 'react'
import type { Canal } from '../features/layout/dadosDeExemplo'

type ListaDeCanaisProps = {
  nomeDoServidor: string
  canais: Canal[]
  canalAtivoId: string
  /** O que vai embaixo da lista (ex.: o painel do usuário). */
  rodape?: ReactNode
}

// Coluna com os canais de texto (#) e de voz (🔊) do servidor.
export default function ListaDeCanais({ nomeDoServidor, canais, canalAtivoId, rodape }: ListaDeCanaisProps) {
  const canaisDeTexto = canais.filter((canal) => canal.tipo === 'texto')
  const canaisDeVoz = canais.filter((canal) => canal.tipo === 'voz')

  function itemDeCanal(canal: Canal) {
    const ativo = canal.id === canalAtivoId
    return (
      <li key={canal.id}>
        <button
          className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left ${
            ativo ? 'bg-fundo-hover text-texto' : 'text-texto-apagado hover:bg-fundo-hover hover:text-texto'
          }`}
        >
          <span className="w-4 text-center">{canal.tipo === 'texto' ? '#' : '🔊'}</span>
          {canal.nome}
        </button>
      </li>
    )
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-fundo-medio">
      <header className="flex h-12 items-center border-b border-borda px-4 font-semibold">
        {nomeDoServidor}
      </header>
      <div className="flex-1 overflow-y-auto p-2">
        <h2 className="px-2 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-texto-apagado">
          Canais de texto
        </h2>
        <ul>{canaisDeTexto.map(itemDeCanal)}</ul>
        <h2 className="px-2 pb-1 pt-4 text-xs font-bold uppercase tracking-wide text-texto-apagado">
          Canais de voz
        </h2>
        <ul>{canaisDeVoz.map(itemDeCanal)}</ul>
      </div>
      {rodape}
    </aside>
  )
}
