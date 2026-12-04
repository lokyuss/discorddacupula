import { useState, type FormEvent } from 'react'
import { entrar } from '../../lib/auth'
import CaixaDeConta from './CaixaDeConta'
import CampoDeTexto from './CampoDeTexto'
import BotaoPrincipal from './BotaoPrincipal'
import Aviso from './Aviso'

type TelaDeEntrarProps = {
  irParaCadastro: () => void
  /** Mensagem vinda do cadastro (ex.: "confira seu e-mail"). */
  avisoInicial?: string
}

// Login com e-mail e senha. Quando dá certo, o App troca de tela sozinho (aoMudarSessao).
export default function TelaDeEntrar({ irParaCadastro, avisoInicial }: TelaDeEntrarProps) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await entrar(email, senha)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível entrar.')
      setCarregando(false)
    }
  }

  return (
    <CaixaDeConta titulo="Bem-vindo de volta!" subtitulo="Entre na sua conta da Cúpula">
      <form onSubmit={enviar} className="space-y-4">
        {avisoInicial && <Aviso tipo="info" texto={avisoInicial} />}
        {erro && <Aviso tipo="erro" texto={erro} />}
        <CampoDeTexto rotulo="E-mail" tipo="email" valor={email} aoMudar={setEmail} autoComplete="email" />
        <CampoDeTexto
          rotulo="Senha"
          tipo="password"
          valor={senha}
          aoMudar={setSenha}
          autoComplete="current-password"
        />
        <BotaoPrincipal texto="Entrar" textoCarregando="Entrando…" carregando={carregando} />
      </form>
      <p className="mt-4 text-sm text-texto-apagado">
        Ainda não tem conta?{' '}
        <button type="button" onClick={irParaCadastro} className="text-destaque-texto hover:underline">
          Cadastre-se
        </button>
      </p>
    </CaixaDeConta>
  )
}
