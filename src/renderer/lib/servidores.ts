// Etapa 3 — Servidores e convites.
// Funções combinadas em docs/COMBINADOS.md. Todas lançam Error com mensagem em
// português; a interface só precisa mostrar error.message.
//
// ATENÇÃO: listar, ver o código e sair dependem das políticas de RLS das tabelas
// servidores e membros (parte do lokyuss). Criar e entrar por convite funcionam
// antes delas, porque usam funções do banco.
import { supabase } from './supabase'

export type Servidor = {
  id: string
  nome: string
  iconeUrl: string | null
  donoId: string
}

type LinhaServidor = {
  id: string
  nome: string
  icone_url: string | null
  dono_id: string
}

function paraServidor(linha: LinhaServidor): Servidor {
  return { id: linha.id, nome: linha.nome, iconeUrl: linha.icone_url, donoId: linha.dono_id }
}

async function meuId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Você precisa estar logado.')
  return id
}

/** Cria um servidor. Quem cria vira dono; já vem com os canais "geral" (texto) e "Geral" (voz). */
export async function criarServidor(nome: string): Promise<Servidor> {
  const nomeLimpo = nome.trim()
  if (nomeLimpo.length < 1 || nomeLimpo.length > 50) {
    throw new Error('O nome do servidor precisa ter entre 1 e 50 caracteres.')
  }
  const { data, error } = await supabase.rpc('criar_servidor', { p_nome: nomeLimpo })
  if (error) throw new Error(error.message)
  return paraServidor(data as LinhaServidor)
}

/** Entra num servidor pelo código de convite (ex.: "K7M2QX9A"). Maiúsculas/minúsculas tanto faz. */
export async function entrarPorConvite(codigo: string): Promise<Servidor> {
  const { data, error } = await supabase.rpc('entrar_por_convite', { p_codigo: codigo.trim() })
  if (error) throw new Error(error.message)
  return paraServidor(data as LinhaServidor)
}

/** Servidores em que o usuário logado está, do mais antigo para o mais novo. */
export async function listarMeusServidores(): Promise<Servidor[]> {
  const id = await meuId()
  const { data, error } = await supabase
    .from('membros')
    .select('entrou_em, servidores ( id, nome, icone_url, dono_id )')
    .eq('usuario_id', id)
    .order('entrou_em', { ascending: true })
  if (error) throw new Error(`Erro ao listar servidores: ${error.message}`)

  const linhas = (data ?? []) as unknown as { servidores: LinhaServidor | null }[]
  return linhas
    .map((linha) => linha.servidores)
    .filter((s): s is LinhaServidor => s !== null)
    .map(paraServidor)
}

/** Código de convite atual de um servidor, para mostrar ou copiar. */
export async function buscarCodigoConvite(servidorId: string): Promise<string> {
  const { data, error } = await supabase
    .from('servidores')
    .select('codigo_convite')
    .eq('id', servidorId)
    .maybeSingle<{ codigo_convite: string }>()
  if (error) throw new Error(`Erro ao buscar convite: ${error.message}`)
  if (!data) throw new Error('Servidor não encontrado.')
  return data.codigo_convite
}

/** Gera um código de convite novo; o antigo para de funcionar. Só o dono pode. */
export async function trocarCodigoConvite(servidorId: string): Promise<string> {
  const { data, error } = await supabase.rpc('trocar_codigo_convite', {
    p_servidor_id: servidorId
  })
  if (error) throw new Error(error.message)
  return data as string
}

/** Sai de um servidor. (Se o dono pode sair ou não, quem decide é a política de segurança.) */
export async function sairDoServidor(servidorId: string): Promise<void> {
  const id = await meuId()
  const { error } = await supabase
    .from('membros')
    .delete()
    .eq('servidor_id', servidorId)
    .eq('usuario_id', id)
  if (error) throw new Error(`Erro ao sair do servidor: ${error.message}`)
}
