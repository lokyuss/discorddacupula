type AvisoProps = {
  tipo: 'erro' | 'info'
  texto: string
}

// Caixa de mensagem: vermelha para erro, âmbar para informação.
export default function Aviso({ tipo, texto }: AvisoProps) {
  const cores =
    tipo === 'erro'
      ? 'border-red-500/50 bg-red-500/10 text-red-300'
      : 'border-destaque/50 bg-destaque/10 text-destaque'
  return (
    <p role={tipo === 'erro' ? 'alert' : 'status'} className={`rounded border px-3 py-2 text-sm ${cores}`}>
      {texto}
    </p>
  )
}
