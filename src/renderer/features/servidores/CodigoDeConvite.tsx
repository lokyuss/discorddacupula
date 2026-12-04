import { useEffect, useState } from 'react'
import { buscarCodigoConvite } from '../../lib/servidores'

type CodigoDeConviteProps = {
  servidorId: string
}

// Caixinha com o código de convite do servidor e o botão de copiar.
export default function CodigoDeConvite({ servidorId }: CodigoDeConviteProps) {
  const [codigo, setCodigo] = useState<string | null>(null)
  const [erro, setErro] = useState('')
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    let ativo = true
    setCodigo(null)
    setErro('')
    buscarCodigoConvite(servidorId)
      .then((c) => ativo && setCodigo(c))
      .catch((falha) => ativo && setErro(falha instanceof Error ? falha.message : 'Erro ao buscar o convite.'))
    return () => {
      ativo = false
    }
  }, [servidorId])

  async function copiar() {
    if (!codigo) return
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setErro('Não foi possível copiar. Selecione o código e copie com Ctrl+C.')
    }
  }

  return (
    <div className="border-b border-borda p-3">
      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-texto-apagado">Código de convite</p>
      {erro ? (
        <p className="text-xs text-erro">{erro}</p>
      ) : (
        <div className="flex items-center gap-2">
          <code className="flex-1 select-text rounded bg-fundo-escuro px-2 py-1 font-mono tracking-widest">
            {codigo ?? '••••••••'}
          </code>
          <button
            type="button"
            onClick={copiar}
            disabled={!codigo}
            className="rounded bg-destaque px-2 py-1 text-xs font-semibold text-texto-no-destaque hover:bg-destaque-forte disabled:opacity-60"
          >
            {copiado ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      )}
    </div>
  )
}
