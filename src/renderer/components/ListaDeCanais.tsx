import { canais } from '../lib/dadosDeExemplo'
import Avatar from './Avatar'

type Props = { nomeDoServidor: string; selecionado: string; aoSelecionar: (id: string) => void }

export default function ListaDeCanais({ nomeDoServidor, selecionado, aoSelecionar }: Props) {
  return (
    <aside className="flex w-60 flex-col bg-painel">
      <header className="flex h-12 items-center border-b border-borda px-4 font-semibold">
        {nomeDoServidor}
      </header>
      <div className="flex-1 space-y-0.5 overflow-y-auto p-2">
        <p className="px-2 pt-2 pb-1 text-xs font-semibold tracking-wide text-suave uppercase">Canais</p>
        {canais.map((c) => (
          <button
            key={c.id}
            onClick={() => aoSelecionar(c.id)}
            className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left ${
              c.id === selecionado ? 'bg-elevado text-texto' : 'text-suave hover:bg-superficie hover:text-texto'
            }`}
          >
            <span className="w-4 text-center opacity-70">{c.tipo === 'voz' ? '🔊' : '#'}</span>
            {c.nome}
          </button>
        ))}
      </div>
      <footer className="flex items-center gap-2 bg-fundo/60 p-2">
        <Avatar nome="Lokyuss" online tamanho="p" />
        <div className="text-sm leading-tight">
          <p className="font-semibold">Lokyuss</p>
          <p className="text-xs text-suave">online</p>
        </div>
      </footer>
    </aside>
  )
}
