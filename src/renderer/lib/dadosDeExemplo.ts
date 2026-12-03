// Dados falsos só para desenhar o layout. Na Etapa 4 virão do Supabase.
export const servidores = [
  { id: '1', nome: 'Cúpula', sigla: 'CU' },
  { id: '2', nome: 'Jogos', sigla: 'JG' },
  { id: '3', nome: 'Estudos', sigla: 'ES' }
]

export const canais = [
  { id: 'c1', nome: 'geral', tipo: 'texto' },
  { id: 'c2', nome: 'avisos', tipo: 'texto' },
  { id: 'c3', nome: 'memes', tipo: 'texto' },
  { id: 'c4', nome: 'Sala de voz', tipo: 'voz' }
] as const

export const mensagens = [
  { id: 'm1', autor: 'Lokyuss', hora: '19:40', texto: 'Bem-vindos ao Cúpula! 🎉' },
  { id: 'm2', autor: 'Amigo', hora: '19:41', texto: 'Ficou bonito, hein. Agora é fazer funcionar.' },
  { id: 'm3', autor: 'Lokyuss', hora: '19:42', texto: 'Próxima etapa: login com o Supabase.' }
]

export const membros = [
  { id: 'u1', nome: 'Lokyuss', online: true },
  { id: 'u2', nome: 'Amigo', online: true },
  { id: 'u3', nome: 'Visitante', online: false }
]
