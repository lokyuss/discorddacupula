type AvatarProps = {
  nome: string
  status?: 'online' | 'ausente' | 'offline'
}

const corDoStatus = {
  online: 'bg-online',
  ausente: 'bg-ausente',
  offline: 'bg-texto-apagado'
}

// Círculo com a primeira letra do nome e, se tiver, a bolinha de status.
export default function Avatar({ nome, status }: AvatarProps) {
  return (
    <div className="relative h-9 w-9 shrink-0">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-destaque-forte font-semibold text-fundo-escuro">
        {nome.charAt(0).toUpperCase()}
      </div>
      {status && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-fundo-medio ${corDoStatus[status]}`}
        />
      )}
    </div>
  )
}
