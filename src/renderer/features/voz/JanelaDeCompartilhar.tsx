import { useEffect, useState } from 'react'
import {
  escolherFonteDeTela,
  listarFontesDeTela,
  type ChamadaDeVoz,
  type FonteDeTela,
  type ModoDaTela
} from '../../lib/voz'
import Janela from '../../components/Janela'
import Aviso from '../auth/Aviso'

type JanelaDeCompartilharProps = {
  chamada: ChamadaDeVoz
  aoFechar: () => void
}

// Escolher o que compartilhar (com miniaturas) e o modo; depois começa.
export default function JanelaDeCompartilhar({ chamada, aoFechar }: JanelaDeCompartilharProps) {
  const [fontes, setFontes] = useState<FonteDeTela[] | null>(null)
  const [escolhida, setEscolhida] = useState<string | null>(null)
  const [modo, setModo] = useState<ModoDaTela>('movimento')
  const [comecando, setComecando] = useState(false)
  const [erro, setErro] = useState('')

  function carregar() {
    setFontes(null)
    setEscolhida(null)
    setErro('')
    listarFontesDeTela()
      .then(setFontes)
      .catch((falha) => setErro(falha instanceof Error ? falha.message : 'Não foi possível listar as telas.'))
  }
  useEffect(carregar, [])

  async function comecar() {
    if (!escolhida) return
    setErro('')
    setComecando(true)
    try {
      await escolherFonteDeTela(escolhida)
      await chamada.compartilharTela(true, modo)
      aoFechar()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível compartilhar.')
      setComecando(false)
    }
  }

  function grupo(titulo: string, lista: FonteDeTela[]) {
    if (lista.length === 0) return null
    return (
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-texto-apagado">{titulo}</h3>
        <div className="grid grid-cols-2 gap-2">
          {lista.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setEscolhida(f.id)}
              aria-pressed={escolhida === f.id}
              className={`overflow-hidden rounded border-2 bg-fundo-escuro text-left ${
                escolhida === f.id ? 'border-destaque' : 'border-transparent hover:border-borda'
              }`}
            >
              <img src={f.miniatura} alt="" className="aspect-video w-full object-contain" />
              <p className="truncate px-2 py-1 text-xs" title={f.nome}>
                {f.nome}
              </p>
            </button>
          ))}
        </div>
      </div>
    )
  }

  function opcaoDeModo(valor: ModoDaTela, rotulo: string, dica: string) {
    const marcado = modo === valor
    return (
      <label
        className={`flex flex-1 cursor-pointer gap-2 rounded border px-3 py-2 ${
          marcado ? 'border-destaque bg-fundo-hover' : 'border-borda hover:bg-fundo-hover'
        }`}
      >
        <input type="radio" name="modo" checked={marcado} onChange={() => setModo(valor)} className="accent-destaque" />
        <span>
          <span className="block text-sm font-semibold">{rotulo}</span>
          <span className="block text-xs text-texto-apagado">{dica}</span>
        </span>
      </label>
    )
  }

  return (
    <Janela titulo="Compartilhar tela" aoFechar={aoFechar} larga>
      <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
        {erro && <Aviso tipo="erro" texto={erro} />}
        {fontes === null && !erro && <p className="text-sm text-texto-apagado">Procurando telas e janelas…</p>}
        {fontes && (
          <>
            {grupo('Telas', fontes.filter((f) => f.tipo === 'tela'))}
            {grupo('Janelas', fontes.filter((f) => f.tipo === 'janela'))}
          </>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        {opcaoDeModo('movimento', 'Jogos', 'Mais fluido')}
        {opcaoDeModo('detalhe', 'Textos', 'Mais nítido')}
      </div>
      <p className="mt-2 text-xs text-texto-apagado">No Windows, o som do PC vai junto.</p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={carregar}
          className="rounded border border-borda px-3 py-2 text-sm text-texto-apagado hover:bg-fundo-hover hover:text-texto"
        >
          Atualizar
        </button>
        <button
          type="button"
          onClick={comecar}
          disabled={!escolhida || comecando}
          className="flex-1 rounded bg-destaque py-2 font-semibold text-texto-no-destaque hover:bg-destaque-forte disabled:cursor-not-allowed disabled:opacity-60"
        >
          {comecando ? 'Começando…' : 'Compartilhar'}
        </button>
      </div>
    </Janela>
  )
}
