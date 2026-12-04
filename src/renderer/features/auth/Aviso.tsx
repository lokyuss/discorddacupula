type AvisoProps = {
  tipo: 'erro' | 'info'
  texto: string
}

// Caixa de mensagem: vermelha para erro, âmbar para informação.
export default function Aviso({ tipo, texto }: AvisoProps) {
  const cores =
    tipo === 'erro'
      ? 'border-erro/50 bg-erro/10 text-erro'
      : 'border-destaque-texto/40 bg-destaque/15 text-destaque-texto'
  return (
    <p role={tipo === 'erro' ? 'alert' : 'status'} className={`rounded border px-3 py-2 text-sm ${cores}`}>
      {texto}
    </p>
  )
}
