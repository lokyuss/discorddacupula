import { membros } from '../lib/dadosDeExemplo'
import Avatar from './Avatar'

export default function ListaDeMembros() {
  return (
    <aside className="w-60 space-y-1 bg-painel p-3">
      <p className="px-2 pb-1 text-xs font-semibold tracking-wide text-suave uppercase">
        Membros — {membros.length}
      </p>
      {membros.map((u) => (
        <div key={u.id} className={`flex items-center gap-3 rounded px-2 py-1.5 hover:bg-superficie ${u.online ? '' : 'opacity-50'}`}>
          <Avatar nome={u.nome} online={u.online} tamanho="p" />
          <span>{u.nome}</span>
        </div>
      ))}
    </aside>
  )
}
