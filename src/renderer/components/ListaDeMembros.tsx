import type { Membro } from '../features/layout/dadosDeExemplo'
import Avatar from './Avatar'

type ListaDeMembrosProps = {
  membros: Membro[]
}

// Coluna da direita com quem está no servidor.
export default function ListaDeMembros({ membros }: ListaDeMembrosProps) {
  return (
    <aside className="w-60 shrink-0 overflow-y-auto bg-fundo-medio p-3">
      <h2 className="px-2 pb-2 text-xs font-bold uppercase tracking-wide text-texto-apagado">
        Membros — {membros.length}
      </h2>
      <ul>
        {membros.map((membro) => (
          <li
            key={membro.id}
            className={`flex items-center gap-3 rounded px-2 py-1.5 hover:bg-fundo-hover ${
              membro.status === 'offline' ? 'opacity-50' : ''
            }`}
          >
            <Avatar nome={membro.nome} status={membro.status} />
            <span className="truncate">{membro.nome}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
