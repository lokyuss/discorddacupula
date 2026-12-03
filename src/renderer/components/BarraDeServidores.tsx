import { servidores } from '../lib/dadosDeExemplo'

type Props = { selecionado: string; aoSelecionar: (id: string) => void }

export default function BarraDeServidores({ selecionado, aoSelecionar }: Props) {
  return (
    <nav className="flex w-[72px] flex-col items-center gap-2 bg-fundo py-3">
      {servidores.map((s) => {
        const ativo = s.id === selecionado
        return (
          <button
            key={s.id}
            title={s.nome}
            onClick={() => aoSelecionar(s.id)}
            className={`grid size-12 place-items-center text-sm font-bold transition-all ${
              ativo
                ? 'rounded-2xl bg-destaque text-fundo'
                : 'rounded-3xl bg-superficie text-texto hover:rounded-2xl hover:bg-elevado'
            }`}
          >
            {s.sigla}
          </button>
        )
      })}
      <div className="my-1 h-px w-8 bg-borda" />
      <button
        title="Criar servidor"
        className="grid size-12 place-items-center rounded-3xl bg-superficie text-2xl text-online transition-all hover:rounded-2xl hover:bg-online hover:text-fundo"
      >
        +
      </button>
    </nav>
  )
}
