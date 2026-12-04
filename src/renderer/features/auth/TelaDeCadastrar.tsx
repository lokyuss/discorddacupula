import { useState, type FormEvent } from 'react'
import { cadastrar } from '../../lib/auth'
import CaixaDeConta from './CaixaDeConta'
import CampoDeTexto from './CampoDeTexto'
import BotaoPrincipal from './BotaoPrincipal'
import Aviso from './Aviso'

type TelaDeCadastrarProps = {
  irParaEntrar: () => void
  /** Chamado quando a conta foi criada mas o e-mail ainda precisa ser confirmado. */
  aoPrecisarConfirmar: (email: string) => void
}

// Cadastro com nome, e-mail e senha.
// Se o Supabase não exigir confirmação, a pessoa já fica logada e o App troca de tela sozinho.
export default function TelaDeCadastrar({ irParaEntrar, aoPrecisarConfirmar }: TelaDeCadastrarProps) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      const resultado = await cadastrar(email, senha, nome)
      if (resultado.precisaConfirmarEmail) aoPrecisarConfirmar(resultado.usuario.email)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível criar a conta.')
      setCarregando(false)
    }
  }

  return (
    <CaixaDeConta titulo="Criar conta" subtitulo="Entre para a Cúpula">
      <form onSubmit={enviar} className="space-y-4">
        {erro && <Aviso tipo="erro" texto={erro} />}
        <CampoDeTexto rotulo="Nome" valor={nome} aoMudar={setNome} autoComplete="nickname" maximo={32} />
        <CampoDeTexto rotulo="E-mail" tipo="email" valor={email} aoMudar={setEmail} autoComplete="email" />
        <CampoDeTexto
          rotulo="Senha"
          tipo="password"
          valor={senha}
          aoMudar={setSenha}
          autoComplete="new-password"
          minimo={6}
          dica="Pelo menos 6 caracteres."
        />
        <BotaoPrincipal texto="Cadastrar" textoCarregando="Criando conta…" carregando={carregando} />
      </form>
      <p className="mt-4 text-sm text-texto-apagado">
        Já tem conta?{' '}
        <button type="button" onClick={irParaEntrar} className="text-destaque-texto hover:underline">
          Entrar
        </button>
      </p>
    </CaixaDeConta>
  )
}
