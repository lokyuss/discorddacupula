import type { Membro } from '../lib/membros'
import Avatar from './Avatar'

type ListaDeMembrosProps = {
  /** null enquanto carrega. */
  membros: Membro[] | null
  erro?: string
}

// Coluna da direita com quem está no servidor. (Status online: Etapa 6.)
export default function ListaDeMembros({ membros, erro }: ListaDeMembrosProps) {
  return (
    <aside className="w-60 shrink-0 overflow-y-auto bg-fundo-medio p-3">
      <h2 className="px-2 pb-2 text-xs font-bold uppercase tracking-wide text-texto-apagado">
        Membros{membros ? ` — ${membros.length}` : ''}
      </h2>
      {erro ? (
        <p className="px-2 text-sm text-erro">{erro}</p>
      ) : membros === null ? (
        <p className="px-2 text-sm text-texto-apagado">Carregando…</p>
      ) : (
        <ul>
          {membros.map((membro) => (
            <li key={membro.id} className="flex items-center gap-3 rounded px-2 py-1.5 hover:bg-fundo-hover">
              <Avatar nome={membro.nome} url={membro.avatarUrl} />
              <span className="truncate">{membro.nome}</span>
              {membro.papel === 'dono' && (
                <span title="Dono do servidor" aria-label="Dono do servidor" className="text-destaque-texto">
                  ♛
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
