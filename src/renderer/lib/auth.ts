// Etapa 2 — Contas: cadastro, login e logout.
// Funções combinadas em docs/COMBINADOS.md. Todas lançam um Error com mensagem em
// português quando algo dá errado; a interface só precisa mostrar error.message.
import type { AuthError, User } from '@supabase/supabase-js'
import { supabase } from './supabase'

export type Usuario = {
  id: string
  email: string
}

export type ResultadoCadastro = {
  usuario: Usuario
  /** true quando o Supabase exige confirmar o e-mail antes do primeiro login. */
  precisaConfirmarEmail: boolean
}

function paraUsuario(user: User): Usuario {
  return { id: user.id, email: user.email ?? '' }
}

function traduzirErro(erro: AuthError): Error {
  const mensagens: Record<string, string> = {
    invalid_credentials: 'E-mail ou senha incorretos.',
    email_not_confirmed: 'Confirme seu e-mail antes de entrar. Veja sua caixa de entrada.',
    user_already_exists: 'Já existe uma conta com esse e-mail.',
    email_exists: 'Já existe uma conta com esse e-mail.',
    weak_password: 'Senha fraca. Use uma senha maior.',
    email_address_invalid: 'E-mail inválido.',
    over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.',
    over_email_send_rate_limit: 'Muitos e-mails enviados. Espere um pouco e tente de novo.'
  }
  const mensagem = (erro.code && mensagens[erro.code]) || `Erro no login: ${erro.message}`
  return new Error(mensagem)
}

/** Cria a conta. O perfil (nome) é criado automaticamente no banco. */
export async function cadastrar(
  email: string,
  senha: string,
  nome: string
): Promise<ResultadoCadastro> {
  const nomeLimpo = nome.trim()
  if (nomeLimpo.length < 1 || nomeLimpo.length > 32) {
    throw new Error('O nome precisa ter entre 1 e 32 caracteres.')
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password: senha,
    options: { data: { nome: nomeLimpo } }
  })
  if (error) throw traduzirErro(error)
  if (!data.user) throw new Error('Não foi possível criar a conta. Tente de novo.')

  return {
    usuario: paraUsuario(data.user),
    precisaConfirmarEmail: data.session === null
  }
}

/** Faz login com e-mail e senha. */
export async function entrar(email: string, senha: string): Promise<Usuario> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: senha
  })
  if (error) throw traduzirErro(error)
  return paraUsuario(data.user)
}

/** Faz logout neste computador. */
export async function sair(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw traduzirErro(error)
}

/** Usuário logado agora, ou null. */
export async function usuarioAtual(): Promise<Usuario | null> {
  const { data } = await supabase.auth.getSession()
  return data.session ? paraUsuario(data.session.user) : null
}

/**
 * Chama `callback` sempre que a pessoa entra ou sai (também ao abrir o app).
 * Devolve uma função para parar de ouvir; use no "cleanup" do useEffect.
 */
export function aoMudarSessao(callback: (usuario: Usuario | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
    callback(sessao ? paraUsuario(sessao.user) : null)
  })
  return () => data.subscription.unsubscribe()
}
