import { useEffect, useState } from 'react'

type AvatarProps = {
  nome: string
  /** Endereço da foto. Se não tiver ou não carregar, mostra a primeira letra do nome. */
  url?: string | null
  status?: 'online' | 'ausente' | 'offline'
}

const corDoStatus = {
  online: 'bg-online',
  ausente: 'bg-ausente',
  offline: 'bg-texto-apagado'
}

// Círculo com a foto (ou a primeira letra do nome) e, se tiver, a bolinha de status.
export default function Avatar({ nome, url, status }: AvatarProps) {
  const [fotoFalhou, setFotoFalhou] = useState(false)
  useEffect(() => setFotoFalhou(false), [url])

  return (
    <div className="relative h-9 w-9 shrink-0">
      {url && !fotoFalhou ? (
        <img
          src={url}
          alt={nome}
          onError={() => setFotoFalhou(true)}
          className="h-9 w-9 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-destaque-forte font-semibold text-texto-no-destaque">
          {nome.charAt(0).toUpperCase()}
        </div>
      )}
      {status && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-fundo-medio ${corDoStatus[status]}`}
        />
      )}
    </div>
  )
}
