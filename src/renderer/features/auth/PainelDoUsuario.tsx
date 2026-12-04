import { useState } from 'react'
import { sair } from '../../lib/auth'
import type { Perfil } from '../../lib/perfis'
import Avatar from '../../components/Avatar'

type PainelDoUsuarioProps = {
  /** null enquanto o perfil ainda não carregou. */
  perfil: Perfil | null
  email: string
  aoEditarPerfil: () => void
}

// Faixa embaixo da lista de canais: avatar, nome, editar perfil e sair.
export default function PainelDoUsuario({ perfil, email, aoEditarPerfil }: PainelDoUsuarioProps) {
  const [saindo, setSaindo] = useState(false)
  const [erro, setErro] = useState('')
  const nome = perfil?.nome ?? email

  async function clicarSair() {
    setErro('')
    setSaindo(true)
    try {
      await sair() // o App volta para a tela de entrar sozinho
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível sair.')
      setSaindo(false)
    }
  }

  return (
    <div className="border-t border-borda bg-fundo-escuro/60 p-2">
      {erro && <p className="mb-1 text-xs text-red-300">{erro}</p>}
      <div className="flex items-center gap-2">
        <Avatar nome={nome} url={perfil?.avatarUrl} status="online" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" title={nome}>
            {nome}
          </p>
          <p className="truncate text-xs text-texto-apagado" title={email}>
            {email}
          </p>
        </div>
        <button
          type="button"
          onClick={aoEditarPerfil}
          title="Editar perfil"
          aria-label="Editar perfil"
          className="rounded p-1.5 text-texto-apagado hover:bg-fundo-hover hover:text-texto"
        >
          ⚙
        </button>
        <button
          type="button"
          onClick={clicarSair}
          disabled={saindo}
          title="Sair"
          aria-label="Sair"
          className="rounded p-1.5 text-texto-apagado hover:bg-fundo-hover hover:text-red-300 disabled:opacity-50"
        >
          ⎋
        </button>
      </div>
    </div>
  )
}
