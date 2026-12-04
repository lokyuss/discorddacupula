import { useState, type FormEvent } from 'react'
import { atualizarMeuPerfil, type Perfil } from '../../lib/perfis'
import Avatar from '../../components/Avatar'
import CampoDeTexto from './CampoDeTexto'
import BotaoPrincipal from './BotaoPrincipal'
import Aviso from './Aviso'

type TelaDeEditarPerfilProps = {
  perfil: Perfil
  aoSalvar: (perfil: Perfil) => void
  aoFechar: () => void
}

// Janela por cima do layout para mudar o nome e a URL do avatar.
export default function TelaDeEditarPerfil({ perfil, aoSalvar, aoFechar }: TelaDeEditarPerfilProps) {
  const [nome, setNome] = useState(perfil.nome)
  const [avatarUrl, setAvatarUrl] = useState(perfil.avatarUrl ?? '')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    const url = avatarUrl.trim()
    if (url && !url.startsWith('https://')) {
      setErro('A URL do avatar precisa começar com https://')
      return
    }
    setCarregando(true)
    try {
      const atualizado = await atualizarMeuPerfil({ nome, avatarUrl: url || null })
      aoSalvar(atualizado)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar.')
      setCarregando(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-sombra/60 p-4"
      onClick={aoFechar}
    >
      <div
        role="dialog"
        aria-label="Editar perfil"
        className="w-full max-w-sm rounded-lg bg-fundo-medio p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-bold">Editar perfil</h2>
        <div className="mb-4 flex items-center gap-3">
          <Avatar nome={nome || perfil.nome} url={avatarUrl.trim() || null} />
          <span className="text-sm text-texto-apagado">Prévia</span>
        </div>
        <form onSubmit={enviar} className="space-y-4">
          {erro && <Aviso tipo="erro" texto={erro} />}
          <CampoDeTexto rotulo="Nome" valor={nome} aoMudar={setNome} maximo={32} />
          <CampoDeTexto
            rotulo="URL do avatar"
            tipo="url"
            valor={avatarUrl}
            aoMudar={setAvatarUrl}
            obrigatorio={false}
            dica="Opcional. Link de uma imagem (https://…). Deixe vazio para usar a inicial."
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={aoFechar}
              className="w-full rounded border border-borda py-2 text-texto-apagado hover:bg-fundo-hover hover:text-texto"
            >
              Cancelar
            </button>
            <BotaoPrincipal texto="Salvar" textoCarregando="Salvando…" carregando={carregando} />
          </div>
        </form>
      </div>
    </div>
  )
}
