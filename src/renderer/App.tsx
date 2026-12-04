import { useEffect, useState } from 'react'
import BarraDeServidores from './components/BarraDeServidores'
import ListaDeCanais from './components/ListaDeCanais'
import AreaDoChat from './components/AreaDoChat'
import ListaDeMembros from './components/ListaDeMembros'
import { servidores, canais, membros, mensagens } from './features/layout/dadosDeExemplo'
import { useSessao } from './features/auth/useSessao'
import TelaDeCarregando from './features/auth/TelaDeCarregando'
import TelasDeConta from './features/auth/TelasDeConta'
import PainelDoUsuario from './features/auth/PainelDoUsuario'
import TelaDeEditarPerfil from './features/auth/TelaDeEditarPerfil'
import { buscarPerfil, type Perfil } from './lib/perfis'

// Sem login: telas de entrar/cadastrar. Com login: layout da Etapa 1 (servidores,
// canais e chat ainda com dados de exemplo) e o painel do usuário com o perfil real.
export default function App() {
  const usuario = useSessao()
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [editandoPerfil, setEditandoPerfil] = useState(false)

  const usuarioId = usuario?.id
  useEffect(() => {
    setPerfil(null)
    setEditandoPerfil(false)
    if (!usuarioId) return
    let ativo = true
    buscarPerfil(usuarioId)
      .then((encontrado) => {
        if (ativo) setPerfil(encontrado)
      })
      .catch((erro) => console.error(erro))
    return () => {
      ativo = false
    }
  }, [usuarioId])

  if (usuario === undefined) return <TelaDeCarregando />
  if (usuario === null) return <TelasDeConta />

  const servidorAtivo = servidores[0]
  const canalAtivo = canais[0]

  return (
    <div className="flex h-screen overflow-hidden">
      <BarraDeServidores servidores={servidores} servidorAtivoId={servidorAtivo.id} />
      <ListaDeCanais
        nomeDoServidor={servidorAtivo.nome}
        canais={canais}
        canalAtivoId={canalAtivo.id}
        rodape={
          <PainelDoUsuario
            perfil={perfil}
            email={usuario.email}
            aoEditarPerfil={() => perfil && setEditandoPerfil(true)}
          />
        }
      />
      <AreaDoChat nomeDoCanal={canalAtivo.nome} mensagens={mensagens} />
      <ListaDeMembros membros={membros} />
      {editandoPerfil && perfil && (
        <TelaDeEditarPerfil
          perfil={perfil}
          aoFechar={() => setEditandoPerfil(false)}
          aoSalvar={(novo) => {
            setPerfil(novo)
            setEditandoPerfil(false)
          }}
        />
      )}
    </div>
  )
}
