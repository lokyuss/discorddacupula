import { useEffect, useState } from 'react'
import BarraDeServidores from './components/BarraDeServidores'
import Janela from './components/Janela'
import { useSessao } from './features/auth/useSessao'
import TelaDeCarregando from './features/auth/TelaDeCarregando'
import TelasDeConta from './features/auth/TelasDeConta'
import PainelDoUsuario from './features/auth/PainelDoUsuario'
import TelaDeEditarPerfil from './features/auth/TelaDeEditarPerfil'
import Aviso from './features/auth/Aviso'
import TelaDeBoasVindas from './features/servidores/TelaDeBoasVindas'
import FormularioDeServidor from './features/servidores/FormularioDeServidor'
import AreaDoServidor from './features/servidores/AreaDoServidor'
import { useChamada } from './features/voz/useChamada'
import { buscarPerfil, type Perfil } from './lib/perfis'
import { listarMeusServidores, type Servidor } from './lib/servidores'

// Sem login: telas de entrar/cadastrar. Com login: os servidores reais da pessoa
// (ou a tela de boas-vindas, se ela ainda não estiver em nenhum).
export default function App() {
  const usuario = useSessao()
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [editandoPerfil, setEditandoPerfil] = useState(false)
  const [servidores, setServidores] = useState<Servidor[] | null>(null)
  const [erroServidores, setErroServidores] = useState('')
  const [servidorAtivoId, setServidorAtivoId] = useState<string | null>(null)
  const [janelaDoMais, setJanelaDoMais] = useState(false)
  const voz = useChamada()
  const sairDaVoz = voz.sair

  const usuarioId = usuario?.id
  useEffect(() => {
    setPerfil(null)
    setEditandoPerfil(false)
    setServidores(null)
    setErroServidores('')
    setServidorAtivoId(null)
    setJanelaDoMais(false)
    if (!usuarioId) return
    let ativo = true
    buscarPerfil(usuarioId)
      .then((encontrado) => {
        if (ativo) setPerfil(encontrado)
      })
      .catch((erro) => console.error(erro))
    listarMeusServidores()
      .then((lista) => {
        if (!ativo) return
        setServidores(lista)
        setServidorAtivoId(lista[0]?.id ?? null)
      })
      .catch((erro) => {
        if (ativo) setErroServidores(erro instanceof Error ? erro.message : 'Erro ao carregar os servidores.')
      })
    return () => {
      ativo = false
    }
  }, [usuarioId])

  // Ao sair da conta (ou trocar de conta), sai da chamada de voz.
  useEffect(() => {
    return () => {
      void sairDaVoz()
    }
  }, [usuarioId, sairDaVoz])

  if (usuario === undefined) return <TelaDeCarregando />
  if (usuario === null) return <TelasDeConta />

  /** Depois de criar um servidor ou entrar por convite: entra na lista e fica escolhido. */
  function aoEntrarEmServidor(servidor: Servidor) {
    setServidores((antes) => {
      const lista = antes ?? []
      return lista.some((s) => s.id === servidor.id) ? lista : [...lista, servidor]
    })
    setServidorAtivoId(servidor.id)
    setJanelaDoMais(false)
  }

  const painel = (
    <PainelDoUsuario
      perfil={perfil}
      email={usuario.email}
      aoEditarPerfil={() => perfil && setEditandoPerfil(true)}
    />
  )

  const janelaDePerfil = editandoPerfil && perfil && (
    <TelaDeEditarPerfil
      perfil={perfil}
      aoFechar={() => setEditandoPerfil(false)}
      aoSalvar={(novo) => {
        setPerfil(novo)
        setEditandoPerfil(false)
      }}
    />
  )

  if (erroServidores) {
    return (
      <main className="flex h-screen items-center justify-center bg-fundo-escuro p-4">
        <div className="w-full max-w-sm space-y-4">
          <Aviso tipo="erro" texto={erroServidores} />
          {painel}
        </div>
      </main>
    )
  }
  if (servidores === null) return <TelaDeCarregando />
  if (servidores.length === 0) {
    return (
      <>
        <TelaDeBoasVindas aoConcluir={aoEntrarEmServidor} painel={painel} />
        {janelaDePerfil}
      </>
    )
  }

  const servidorAtivo = servidores.find((s) => s.id === servidorAtivoId) ?? servidores[0]

  return (
    <div className="flex h-screen overflow-hidden">
      <BarraDeServidores
        servidores={servidores}
        servidorAtivoId={servidorAtivo.id}
        aoEscolher={setServidorAtivoId}
        aoClicarMais={() => setJanelaDoMais(true)}
      />
      <AreaDoServidor
        servidor={servidorAtivo}
        souDono={servidorAtivo.donoId === usuario.id}
        painel={painel}
        eu={{ id: usuario.id, nome: perfil?.nome ?? usuario.email, avatarUrl: perfil?.avatarUrl ?? null }}
        voz={voz}
      />
      {janelaDoMais && (
        <Janela titulo="Adicionar servidor" aoFechar={() => setJanelaDoMais(false)}>
          <FormularioDeServidor aoConcluir={aoEntrarEmServidor} />
        </Janela>
      )}
      {janelaDePerfil}
    </div>
  )
}
