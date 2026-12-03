// Etapa 3 — Canais de texto e de voz.
// ATENÇÃO: dependem das políticas de RLS da tabela canais (parte do lokyuss).
import { supabase } from './supabase'

export type TipoCanal = 'texto' | 'voz'

export type Canal = {
  id: string
  servidorId: string
  nome: string
  tipo: TipoCanal
  posicao: number
}

type LinhaCanal = {
  id: string
  servidor_id: string
  nome: string
  tipo: TipoCanal
  posicao: number
}

const COLUNAS = 'id, servidor_id, nome, tipo, posicao'

function paraCanal(linha: LinhaCanal): Canal {
  return {
    id: linha.id,
    servidorId: linha.servidor_id,
    nome: linha.nome,
    tipo: linha.tipo,
    posicao: linha.posicao
  }
}

/** Canais de um servidor, na ordem de exibição (texto e voz juntos; filtre por `tipo`). */
export async function listarCanais(servidorId: string): Promise<Canal[]> {
  const { data, error } = await supabase
    .from('canais')
    .select(COLUNAS)
    .eq('servidor_id', servidorId)
    .order('posicao', { ascending: true })
    .order('criado_em', { ascending: true })
  if (error) throw new Error(`Erro ao listar canais: ${error.message}`)
  return ((data ?? []) as LinhaCanal[]).map(paraCanal)
}

/** Cria um canal no fim da lista. (Quem pode criar: quem decide é a política de segurança.) */
export async function criarCanal(
  servidorId: string,
  nome: string,
  tipo: TipoCanal
): Promise<Canal> {
  const nomeLimpo = nome.trim()
  if (nomeLimpo.length < 1 || nomeLimpo.length > 32) {
    throw new Error('O nome do canal precisa ter entre 1 e 32 caracteres.')
  }
  const { data, error } = await supabase
    .from('canais')
    // posicao fica 0: canais com a mesma posição aparecem por ordem de criação.
    .insert({ servidor_id: servidorId, nome: nomeLimpo, tipo })
    .select(COLUNAS)
    .single<LinhaCanal>()
  if (error) throw new Error(`Erro ao criar canal: ${error.message}`)
  return paraCanal(data)
}
