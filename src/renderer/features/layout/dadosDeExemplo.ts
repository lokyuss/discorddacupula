// Dados FALSOS só para desenhar o layout da Etapa 1.
// Nas próximas etapas eles serão trocados pelas funções de src/renderer/lib/.

export type Servidor = { id: string; nome: string; sigla: string }
export type Canal = { id: string; nome: string; tipo: 'texto' | 'voz' }
export type Membro = { id: string; nome: string; status: 'online' | 'ausente' | 'offline' }
export type Mensagem = { id: string; autor: string; horario: string; texto: string }

export const servidores: Servidor[] = [
  { id: 's1', nome: 'Turma da Cúpula', sigla: 'TC' },
  { id: 's2', nome: 'Jogatina', sigla: 'JG' },
  { id: 's3', nome: 'Estudos', sigla: 'ES' }
]

export const canais: Canal[] = [
  { id: 'c1', nome: 'geral', tipo: 'texto' },
  { id: 'c2', nome: 'avisos', tipo: 'texto' },
  { id: 'c3', nome: 'memes', tipo: 'texto' },
  { id: 'c4', nome: 'Sala de conversa', tipo: 'voz' },
  { id: 'c5', nome: 'Jogando', tipo: 'voz' }
]

export const membros: Membro[] = [
  { id: 'm1', nome: 'lokyuss', status: 'online' },
  { id: 'm2', nome: 'stydavyd', status: 'online' },
  { id: 'm3', nome: 'Ana', status: 'ausente' },
  { id: 'm4', nome: 'Bruno', status: 'offline' }
]

export const mensagens: Mensagem[] = [
  { id: 'msg1', autor: 'stydavyd', horario: '19:02', texto: 'Back-end das contas está pronto no PR #4!' },
  { id: 'msg2', autor: 'lokyuss', horario: '19:05', texto: 'Boa! Estou refazendo o esqueleto agora.' },
  { id: 'msg3', autor: 'Ana', horario: '19:10', texto: 'Quando sai o compartilhamento de tela? 👀' }
]
