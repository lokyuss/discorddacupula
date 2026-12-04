import { useEffect, useState, type ReactNode } from 'react'
import type { Servidor } from '../../lib/servidores'
import { listarCanais, type Canal } from '../../lib/canais'
import { listarMembros, type Membro } from '../../lib/membros'
import ListaDeCanais from '../../components/ListaDeCanais'
import AreaDoChat from '../../components/AreaDoChat'
import ListaDeMembros from '../../components/ListaDeMembros'
import Janela from '../../components/Janela'
import ChatDoCanal from '../chat/ChatDoCanal'
import type { Eu } from '../chat/useMensagens'
import CodigoDeConvite from './CodigoDeConvite'
import FormularioDeCanal from './FormularioDeCanal'

type AreaDoServidorProps = {
  servidor: Servidor
  /** Só o dono pode criar canais (política "dono cria canais"). */
  souDono: boolean
  painel: ReactNode
  /** Quem está usando o app (para mostrar as mensagens "enviando…"). */
  eu: Eu
}

function mensagemDe(falha: unknown, padrao: string): string {
  return falha instanceof Error ? falha.message : padrao
}

// Tudo o que aparece com um servidor escolhido: canais, convite, chat e membros.
export default function AreaDoServidor({ servidor, souDono, painel, eu }: AreaDoServidorProps) {
  const [canais, setCanais] = useState<Canal[] | null>(null)
  const [erroCanais, setErroCanais] = useState('')
  const [canalAtivoId, setCanalAtivoId] = useState<string | null>(null)
  const [membros, setMembros] = useState<Membro[] | null>(null)
  const [erroMembros, setErroMembros] = useState('')
  const [criandoCanal, setCriandoCanal] = useState(false)

  useEffect(() => {
    let ativo = true
    setCanais(null)
    setErroCanais('')
    setCanalAtivoId(null)
    setMembros(null)
    setErroMembros('')
    setCriandoCanal(false)

    listarCanais(servidor.id)
      .then((lista) => {
        if (!ativo) return
        setCanais(lista)
        // Começa no primeiro canal de texto (ou no primeiro que houver).
        const inicial = lista.find((c) => c.tipo === 'texto') ?? lista[0]
        setCanalAtivoId(inicial?.id ?? null)
      })
      .catch((falha) => ativo && setErroCanais(mensagemDe(falha, 'Erro ao carregar os canais.')))

    listarMembros(servidor.id)
      .then((lista) => ativo && setMembros(lista))
      .catch((falha) => ativo && setErroMembros(mensagemDe(falha, 'Erro ao carregar os membros.')))

    return () => {
      ativo = false
    }
  }, [servidor.id])

  const canalAtivo = canais?.find((c) => c.id === canalAtivoId) ?? null

  return (
    <>
      <ListaDeCanais
        nomeDoServidor={servidor.nome}
        canais={canais}
        erro={erroCanais}
        canalAtivoId={canalAtivoId}
        aoEscolher={setCanalAtivoId}
        aoClicarCriarCanal={souDono ? () => setCriandoCanal(true) : undefined}
        topo={<CodigoDeConvite servidorId={servidor.id} />}
        rodape={painel}
      />
      {canalAtivo?.tipo === 'texto' ? (
        <ChatDoCanal key={canalAtivo.id} canal={canalAtivo} eu={eu} />
      ) : (
        <AreaDoChat canal={canalAtivo} />
      )}
      <ListaDeMembros membros={membros} erro={erroMembros} />
      {criandoCanal && (
        <Janela titulo="Criar canal" aoFechar={() => setCriandoCanal(false)}>
          <FormularioDeCanal
            servidorId={servidor.id}
            aoCriar={(novo) => {
              setCanais((antes) => [...(antes ?? []), novo])
              setCanalAtivoId(novo.id)
              setCriandoCanal(false)
            }}
          />
        </Janela>
      )}
    </>
  )
}
