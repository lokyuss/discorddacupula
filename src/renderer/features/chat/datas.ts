// Ajudas de data/hora do chat (tudo no horário do computador da pessoa).

const MINUTOS_PARA_AGRUPAR = 5

function mesmoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** "14:05" */
export function hora(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/** "Hoje", "Ontem" ou "3 de dezembro de 2026". */
export function nomeDoDia(iso: string, agora = new Date()): string {
  const data = new Date(iso)
  if (mesmoDia(data, agora)) return 'Hoje'
  const ontem = new Date(agora)
  ontem.setDate(agora.getDate() - 1)
  if (mesmoDia(data, ontem)) return 'Ontem'
  return data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** As duas datas são de dias diferentes? (para o separador "Hoje"/"Ontem") */
export function diasDiferentes(isoA: string, isoB: string): boolean {
  return !mesmoDia(new Date(isoA), new Date(isoB))
}

/** Mensagens do mesmo autor, no mesmo dia e com até 5 minutos de diferença ficam juntas. */
export function podeAgrupar(isoAnterior: string, isoAtual: string): boolean {
  const diferenca = new Date(isoAtual).getTime() - new Date(isoAnterior).getTime()
  return !diasDiferentes(isoAnterior, isoAtual) && diferenca >= 0 && diferenca <= MINUTOS_PARA_AGRUPAR * 60_000
}
