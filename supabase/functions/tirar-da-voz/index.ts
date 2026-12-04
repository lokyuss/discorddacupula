// Função "tirar-da-voz" (roda no Supabase, não no app).
//
// Quem chama é o PRÓPRIO BANCO (gatilhos da migration 20261204004000_tirar_da_voz),
// nunca o app. Dois tipos de aviso:
//   { acao: 'remover', usuarioId, salas: [...] } → alguém saiu do servidor: desconecta a
//      pessoa dessas salas de voz do LiveKit.
//   { acao: 'fechar', salas: [...] } → canal de voz apagado: fecha a sala (todos saem).
//
// Proteção: o pedido precisa trazer o cabeçalho "x-segredo" igual ao segredo
// TIRAR_DA_VOZ_SEGREDO. Por isso esta função é publicada SEM a verificação de login
// (o banco não tem login de usuário).
//
// Segredos necessários (Supabase > Edge Functions > Secrets):
//   LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET (os mesmos da livekit-token)
//   TIRAR_DA_VOZ_SEGREDO (o mesmo valor guardado no Vault como "tirar_da_voz_segredo")
//
// Revisão de segurança: lokyuss (PLANO.md, seção 3).
import { RoomServiceClient } from 'npm:livekit-server-sdk@2'

function responder(corpo: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAXIMO_DE_SALAS = 200

// Compara sem "vazar" pelo tempo de resposta quantos caracteres estavam certos.
async function segredoConfere(recebido: string, esperado: string): Promise<boolean> {
  const codificar = (texto: string) =>
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  const [a, b] = await Promise.all([codificar(recebido), codificar(esperado)])
  const va = new Uint8Array(a)
  const vb = new Uint8Array(b)
  let diferenca = 0
  for (let i = 0; i < va.length; i++) diferenca |= va[i] ^ vb[i]
  return diferenca === 0
}

// "Não encontrado" não é erro aqui: a pessoa já não estava na sala, ou a sala já não existia.
function naoEncontrado(erro: unknown): boolean {
  const e = erro as { status?: number; code?: string }
  return e?.status === 404 || e?.code === 'not_found'
}

function listaDeSalas(valor: unknown): string[] | null {
  if (!Array.isArray(valor) || valor.length === 0 || valor.length > MAXIMO_DE_SALAS) return null
  if (!valor.every((sala) => typeof sala === 'string' && FORMATO_UUID.test(sala))) return null
  return valor as string[]
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return responder({ erro: 'Use POST.' }, 405)

  const segredo = Deno.env.get('TIRAR_DA_VOZ_SEGREDO')
  const livekitUrl = Deno.env.get('LIVEKIT_URL')
  const livekitChave = Deno.env.get('LIVEKIT_API_KEY')
  const livekitSegredo = Deno.env.get('LIVEKIT_API_SECRET')
  if (!segredo || !livekitUrl || !livekitChave || !livekitSegredo) {
    console.error('Faltam segredos: TIRAR_DA_VOZ_SEGREDO, LIVEKIT_URL, LIVEKIT_API_KEY ou LIVEKIT_API_SECRET.')
    return responder({ erro: 'Não configurado.' }, 500)
  }

  if (!(await segredoConfere(req.headers.get('x-segredo') ?? '', segredo))) {
    return responder({ erro: 'Não autorizado.' }, 401)
  }

  let aviso: { acao?: unknown; usuarioId?: unknown; salas?: unknown }
  try {
    aviso = await req.json()
  } catch {
    return responder({ erro: 'Pedido inválido.' }, 400)
  }

  const salas = listaDeSalas(aviso?.salas)
  if (!salas) return responder({ erro: 'Salas inválidas.' }, 400)

  // O SDK troca sozinho "wss://" por "https://".
  const livekit = new RoomServiceClient(livekitUrl, livekitChave, livekitSegredo)

  let tarefas: Promise<void>[]
  if (aviso.acao === 'remover') {
    const usuarioId = aviso.usuarioId
    if (typeof usuarioId !== 'string' || !FORMATO_UUID.test(usuarioId)) {
      return responder({ erro: 'Usuário inválido.' }, 400)
    }
    // Sala = id do canal; identidade = id do usuário (igual à livekit-token).
    tarefas = salas.map((sala) => livekit.removeParticipant(sala, usuarioId))
  } else if (aviso.acao === 'fechar') {
    tarefas = salas.map((sala) => livekit.deleteRoom(sala))
  } else {
    return responder({ erro: 'Ação inválida.' }, 400)
  }

  const resultados = await Promise.allSettled(tarefas)
  const falhas = resultados.filter(
    (r): r is PromiseRejectedResult => r.status === 'rejected' && !naoEncontrado(r.reason)
  )
  if (falhas.length > 0) {
    falhas.forEach((f) => console.error(`Erro no LiveKit (${aviso.acao}):`, f.reason?.message ?? f.reason))
    return responder({ erro: 'O LiveKit recusou parte do pedido.', falhas: falhas.length }, 502)
  }

  return responder({ ok: true, acao: aviso.acao, salas: salas.length })
})
