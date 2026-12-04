import type { ReactNode } from 'react'
import type { Canal } from '../lib/canais'
import type { Participante } from '../lib/voz'

type ListaDeCanaisProps = {
  nomeDoServidor: string
  /** null enquanto carrega. */
  canais: Canal[] | null
  erro?: string
  canalAtivoId: string | null
  aoEscolher: (canalId: string) => void
  /** Se for passado, aparece o botão "+" para criar canal. */
  aoClicarCriarCanal?: () => void
  /** O que vai logo abaixo do nome do servidor (ex.: o código de convite). */
  topo?: ReactNode
  /** O que vai embaixo da lista (ex.: o painel do usuário). */
  rodape?: ReactNode
  /** Quem está na chamada de voz em que o usuário está (aparece embaixo desse canal). */
  emVoz?: { canalId: string; participantes: Participante[] }
}

// Coluna com os canais de texto (#) e de voz (🔊) do servidor.
export default function ListaDeCanais({
  nomeDoServidor,
  canais,
  erro,
  canalAtivoId,
  aoEscolher,
  aoClicarCriarCanal,
  topo,
  rodape,
  emVoz
}: ListaDeCanaisProps) {
  const canaisDeTexto = (canais ?? []).filter((canal) => canal.tipo === 'texto')
  const canaisDeVoz = (canais ?? []).filter((canal) => canal.tipo === 'voz')

  function itemDeCanal(canal: Canal) {
    const ativo = canal.id === canalAtivoId
    return (
      <li key={canal.id}>
        <button
          onClick={() => aoEscolher(canal.id)}
          aria-current={ativo}
          className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left ${
            ativo ? 'bg-fundo-hover text-texto' : 'text-texto-apagado hover:bg-fundo-hover hover:text-texto'
          }`}
        >
          <span className="w-4 shrink-0 text-center">{canal.tipo === 'texto' ? '#' : '🔊'}</span>
          <span className="truncate">{canal.nome}</span>
        </button>
        {emVoz?.canalId === canal.id && emVoz.participantes.length > 0 && (
          <ul className="mb-1 ml-8">
            {emVoz.participantes.map((p) => (
              <li key={p.id} className="flex items-center gap-1.5 py-0.5 text-sm text-texto-apagado">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${p.falando ? 'bg-online' : 'bg-borda'}`}
                  title={p.falando ? 'Falando' : undefined}
                />
                <span className={`truncate ${p.falando ? 'text-texto' : ''}`}>{p.nome}</span>
                {p.compartilhandoTela && (
                  <span title="Compartilhando a tela" aria-label="Compartilhando a tela" className="text-destaque-texto">
                    🖥
                  </span>
                )}
                {!p.microfoneLigado && (
                  <span title="Microfone desligado" aria-label="Microfone desligado" className="text-xs">
                    🔇
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </li>
    )
  }

  function titulo(texto: string, primeiro: boolean) {
    return (
      <div className={`flex items-center justify-between px-2 pb-1 ${primeiro ? 'pt-3' : 'pt-4'}`}>
        <h2 className="text-xs font-bold uppercase tracking-wide text-texto-apagado">{texto}</h2>
        {aoClicarCriarCanal && (
          <button
            onClick={aoClicarCriarCanal}
            title="Criar canal"
            aria-label="Criar canal"
            className="px-1 text-lg leading-none text-texto-apagado hover:text-texto"
          >
            +
          </button>
        )}
      </div>
    )
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-fundo-medio">
      <header className="flex h-12 shrink-0 items-center border-b border-borda px-4 font-semibold">
        <span className="truncate" title={nomeDoServidor}>
          {nomeDoServidor}
        </span>
      </header>
      {topo}
      <div className="flex-1 overflow-y-auto p-2">
        {erro ? (
          <p className="p-2 text-sm text-erro">{erro}</p>
        ) : canais === null ? (
          <p className="p-2 text-sm text-texto-apagado">Carregando canais…</p>
        ) : (
          <>
            {titulo('Canais de texto', true)}
            <ul>{canaisDeTexto.map(itemDeCanal)}</ul>
            {titulo('Canais de voz', false)}
            <ul>{canaisDeVoz.map(itemDeCanal)}</ul>
          </>
        )}
      </div>
      {rodape}
    </aside>
  )
}
