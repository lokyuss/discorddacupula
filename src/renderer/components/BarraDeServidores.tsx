import type { Servidor } from '../lib/servidores'

type BarraDeServidoresProps = {
  servidores: Servidor[]
  servidorAtivoId: string | null
  aoEscolher: (servidorId: string) => void
  aoClicarMais: () => void
}

/** Até 2 letras do nome: "Turma da Cúpula" → "TC", "Jogatina" → "JO". */
function sigla(nome: string): string {
  // Ignora palavras curtas como "da", "de", "e".
  const palavras = nome.trim().split(/\s+/).filter((p) => p.length > 2)
  if (palavras.length >= 2) return (palavras[0][0] + palavras[1][0]).toUpperCase()
  return nome.trim().slice(0, 2).toUpperCase()
}

// Coluna fina da esquerda com um botão para cada servidor e o "+".
export default function BarraDeServidores({
  servidores,
  servidorAtivoId,
  aoEscolher,
  aoClicarMais
}: BarraDeServidoresProps) {
  return (
    <nav className="flex w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-fundo-escuro py-3">
      {servidores.map((servidor) => {
        const ativo = servidor.id === servidorAtivoId
        return (
          <button
            key={servidor.id}
            title={servidor.nome}
            aria-label={servidor.nome}
            aria-current={ativo}
            onClick={() => aoEscolher(servidor.id)}
            className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden font-semibold transition-all ${
              ativo
                ? 'rounded-2xl bg-destaque text-texto-no-destaque'
                : 'rounded-full bg-fundo-chat text-texto hover:rounded-2xl hover:bg-destaque-forte hover:text-texto-no-destaque'
            }`}
          >
            {sigla(servidor.nome)}
          </button>
        )
      })}
      <div className="my-1 h-px w-8 shrink-0 bg-borda" />
      <button
        title="Criar servidor ou entrar com convite"
        aria-label="Criar servidor ou entrar com convite"
        onClick={aoClicarMais}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-fundo-chat text-2xl text-destaque-texto transition-all hover:rounded-2xl hover:bg-destaque hover:text-texto-no-destaque"
      >
        +
      </button>
    </nav>
  )
}
