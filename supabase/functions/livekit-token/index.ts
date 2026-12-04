// Etapa 5 — Função "livekit-token" (roda no Supabase, não no app).
//
// O app pede: "quero entrar no canal de voz X". Esta função:
//   1. confere quem está pedindo (pelo login do Supabase);
//   2. confere no banco se a pessoa é membro do servidor e se o canal é de voz;
//   3. devolve o endereço do LiveKit e um passe (token) válido por 10 minutos, só para essa sala.
//
// A chave secreta do LiveKit fica SÓ aqui, nos segredos do Supabase. Nunca vai para o app.
// Segredos necessários (Supabase > Edge Functions > Secrets):
//   LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET
// SUPABASE_URL e SUPABASE_ANON_KEY o Supabase já fornece sozinho.
//
// Revisão de segurança: lokyuss (PLANO.md, seção 3).
import { createClient } from 'npm:@supabase/supabase-js@2'
import { AccessToken, TrackSource } from 'npm:livekit-server-sdk@2'

const cabecalhosCors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

function responder(corpo: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cabecalhosCors, 'Content-Type': 'application/json' }
  })
}

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabecalhosCors })
  if (req.method !== 'POST') return responder({ erro: 'Use POST.' }, 405)

  const livekitUrl = Deno.env.get('LIVEKIT_URL')
  const livekitChave = Deno.env.get('LIVEKIT_API_KEY')
  const livekitSegredo = Deno.env.get('LIVEKIT_API_SECRET')
  if (!livekitUrl || !livekitChave || !livekitSegredo) {
    console.error('Faltam os segredos LIVEKIT_URL, LIVEKIT_API_KEY ou LIVEKIT_API_SECRET.')
    return responder({ erro: 'Servidor de voz não configurado.' }, 500)
  }

  const autorizacao = req.headers.get('Authorization')
  if (!autorizacao) return responder({ erro: 'Você precisa estar logado.' }, 401)

  // Cliente do Supabase agindo COMO o usuário que pediu (respeita RLS e auth.uid()).
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: autorizacao } } }
  )

  const { data: dadosUsuario, error: erroUsuario } = await supabase.auth.getUser()
  const usuario = dadosUsuario?.user
  if (erroUsuario || !usuario) return responder({ erro: 'Você precisa estar logado.' }, 401)

  let canalId: unknown
  try {
    canalId = (await req.json())?.canalId
  } catch {
    return responder({ erro: 'Pedido inválido.' }, 400)
  }
  if (typeof canalId !== 'string' || !FORMATO_UUID.test(canalId)) {
    return responder({ erro: 'Canal inválido.' }, 400)
  }

  const { data: nome, error: erroPermissao } = await supabase.rpc('pode_entrar_na_voz', {
    p_canal_id: canalId
  })
  if (erroPermissao) {
    console.error('Erro ao conferir permissão:', erroPermissao.message)
    return responder({ erro: 'Não foi possível conferir a permissão.' }, 500)
  }
  if (typeof nome !== 'string') {
    return responder({ erro: 'Você não pode entrar neste canal de voz.' }, 403)
  }

  // Sala do LiveKit = id do canal. Identidade = id do usuário (igual ao do Supabase).
  const passe = new AccessToken(livekitChave, livekitSegredo, {
    identity: usuario.id,
    name: nome,
    // Curto de propósito: quem sai do servidor é tirado da sala (função tirar-da-voz), mas
    // um passe não pode ser cancelado. Com 10 minutos, um passe antigo logo deixa de servir.
    // Chamadas longas não caem: o LiveKit renova o passe sozinho de quem está conectado.
    ttl: '10m'
  })
  passe.addGrant({
    room: canalId,
    roomJoin: true,
    canPublish: true,
    // Só microfone, tela e som da tela (sem câmera), como pediu a revisão de segurança.
    canPublishSources: [TrackSource.MICROPHONE, TrackSource.SCREEN_SHARE, TrackSource.SCREEN_SHARE_AUDIO],
    canSubscribe: true, // ouvir e ver os outros
    canPublishData: false // o app não usa mensagens de dados pelo LiveKit
  })

  return responder({ url: livekitUrl, token: await passe.toJwt() })
})
