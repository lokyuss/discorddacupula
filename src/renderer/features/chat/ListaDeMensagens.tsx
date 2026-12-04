import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import type { Eu, ItemDoChat } from './useMensagens'
import ItemDeMensagem from './ItemDeMensagem'
import SeparadorDeDia from './SeparadorDeDia'
import { diasDiferentes, nomeDoDia, podeAgrupar } from './datas'

type ListaDeMensagensProps = {
  itens: ItemDoChat[]
  eu: Eu
  nomeDoCanal: string
  carregandoInicio: boolean
  carregandoAntigas: boolean
  temMaisAntigas: boolean
  carregarAntigas: () => void
  tentarDeNovo: (chave: string) => void
  descartar: (chave: string) => void
}

/** Distância (px) do fim que ainda conta como "estou no fim da conversa". */
const PERTO_DO_FIM = 80
/** Distância (px) do topo que já dispara "carregar mais antigas". */
const PERTO_DO_TOPO = 60

function dadosDoItem(item: ItemDoChat, eu: Eu) {
  if (item.tipo === 'pendente') {
    return { autorId: eu.id, nome: eu.nome, avatarUrl: eu.avatarUrl, conteudo: item.conteudo, criadoEm: item.criadoEm }
  }
  const { mensagem } = item
  return {
    autorId: mensagem.autor?.id ?? null,
    nome: mensagem.autor?.nome ?? 'usuário removido',
    avatarUrl: mensagem.autor?.avatarUrl ?? null,
    conteudo: mensagem.conteudo,
    criadoEm: mensagem.criadoEm
  }
}

// Lista rolável das mensagens.
// - Abre no fim da conversa.
// - Ao chegar no topo, carrega as mais antigas sem a tela pular.
// - Se a pessoa está lendo coisas antigas e chega mensagem nova, mostra "Novas mensagens ↓".
export default function ListaDeMensagens({
  itens,
  eu,
  nomeDoCanal,
  carregandoInicio,
  carregandoAntigas,
  temMaisAntigas,
  carregarAntigas,
  tentarDeNovo,
  descartar
}: ListaDeMensagensProps) {
  const caixa = useRef<HTMLDivElement>(null)
  const estaNoFim = useRef(true)
  const jaAbriuNoFim = useRef(false)
  const primeiraChave = useRef<string | null>(null)
  const ultimaChave = useRef<string | null>(null)
  /** Altura e posição antes de carregar as antigas, para manter a tela no lugar. */
  const antesDeCarregar = useRef<{ altura: number; topo: number } | null>(null)
  const [avisoDeNovas, setAvisoDeNovas] = useState(false)

  function irParaOFim() {
    const el = caixa.current
    if (!el) return
    el.scrollTop = el.scrollHeight
    estaNoFim.current = true
    setAvisoDeNovas(false)
  }

  useLayoutEffect(() => {
    const el = caixa.current
    if (!el || carregandoInicio) return

    const novaPrimeira = itens[0]?.chave ?? null
    const novaUltima = itens[itens.length - 1]?.chave ?? null
    const ultimo = itens[itens.length - 1]

    if (!jaAbriuNoFim.current) {
      // Primeira vez com as mensagens na tela: começa no fim.
      jaAbriuNoFim.current = true
      irParaOFim()
    } else if (novaPrimeira !== primeiraChave.current && antesDeCarregar.current) {
      // Entraram mensagens antigas em cima: compensa a altura nova para não pular.
      const { altura, topo } = antesDeCarregar.current
      el.scrollTop = el.scrollHeight - altura + topo
      antesDeCarregar.current = null
    } else if (novaUltima !== ultimaChave.current && ultimo) {
      // Chegou mensagem nova no fim.
      const minha = ultimo.tipo === 'pendente' || ultimo.mensagem.autor?.id === eu.id
      if (estaNoFim.current || minha) irParaOFim()
      else setAvisoDeNovas(true)
    }

    primeiraChave.current = novaPrimeira
    ultimaChave.current = novaUltima
  }, [itens, carregandoInicio, eu.id])

  // Se terminou de carregar as antigas sem trazer nada, esquece a posição guardada.
  useLayoutEffect(() => {
    if (!carregandoAntigas && antesDeCarregar.current && itens[0]?.chave === primeiraChave.current) {
      antesDeCarregar.current = null
    }
  }, [carregandoAntigas, itens])

  function aoRolar() {
    const el = caixa.current
    if (!el) return
    estaNoFim.current = el.scrollHeight - el.scrollTop - el.clientHeight < PERTO_DO_FIM
    if (estaNoFim.current) setAvisoDeNovas(false)

    if (el.scrollTop < PERTO_DO_TOPO && temMaisAntigas && !carregandoAntigas && !antesDeCarregar.current) {
      antesDeCarregar.current = { altura: el.scrollHeight, topo: el.scrollTop }
      carregarAntigas()
    }
  }

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={caixa} onScroll={aoRolar} className="h-full overflow-y-auto pb-4">
        {carregandoInicio ? (
          <p className="p-4 text-center text-sm text-texto-apagado">Carregando mensagens…</p>
        ) : (
          <>
            {carregandoAntigas && (
              <p className="p-2 text-center text-xs text-texto-apagado">Carregando mensagens antigas…</p>
            )}
            {!temMaisAntigas && (
              <div className="px-4 pb-2 pt-8">
                <p className="text-2xl font-bold"># {nomeDoCanal}</p>
                <p className="text-texto-apagado">Este é o começo do canal #{nomeDoCanal}.</p>
              </div>
            )}
            {itens.map((item, i) => {
              const atual = dadosDoItem(item, eu)
              const anterior = i > 0 ? dadosDoItem(itens[i - 1], eu) : null
              const novoDia = !anterior || diasDiferentes(anterior.criadoEm, atual.criadoEm)
              const agrupada =
                !!anterior &&
                !novoDia &&
                atual.autorId !== null &&
                anterior.autorId === atual.autorId &&
                podeAgrupar(anterior.criadoEm, atual.criadoEm)
              return (
                <Fragment key={item.chave}>
                  {novoDia && <SeparadorDeDia texto={nomeDoDia(atual.criadoEm)} />}
                  <ItemDeMensagem
                    autorNome={atual.nome}
                    autorAvatarUrl={atual.avatarUrl}
                    conteudo={atual.conteudo}
                    criadoEm={atual.criadoEm}
                    agrupada={agrupada}
                    estado={item.tipo === 'pendente' ? item.estado : undefined}
                    erro={item.tipo === 'pendente' ? item.erro : undefined}
                    aoTentarDeNovo={() => tentarDeNovo(item.chave)}
                    aoDescartar={() => descartar(item.chave)}
                  />
                </Fragment>
              )
            })}
          </>
        )}
      </div>
      {avisoDeNovas && (
        <button
          type="button"
          onClick={irParaOFim}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-destaque px-4 py-1.5 text-sm font-semibold text-texto-no-destaque shadow-lg hover:bg-destaque-forte"
        >
          Novas mensagens ↓
        </button>
      )}
    </div>
  )
}
