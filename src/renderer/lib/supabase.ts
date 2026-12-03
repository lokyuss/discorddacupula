// Cliente único do Supabase usado por todo o app.
// A interface NÃO importa este arquivo direto: ela usa as funções de auth.ts, perfis.ts etc.
//
// As duas variáveis vêm do arquivo .env (copie de .env.example).
// A chave "anon" é pública por natureza; a proteção dos dados vem das políticas de RLS.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chaveAnon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!url || !chaveAnon) {
  throw new Error(
    'Faltam VITE_SUPABASE_URL e/ou VITE_SUPABASE_ANON_KEY. Copie .env.example para .env e preencha.'
  )
}

export const supabase = createClient(url, chaveAnon, {
  auth: {
    persistSession: true, // continua logado ao fechar e abrir o app
    autoRefreshToken: true
  }
})
