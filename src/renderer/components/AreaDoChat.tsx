import { mensagens } from '../lib/dadosDeExemplo'
import Avatar from './Avatar'

export default function AreaDoChat({ nomeDoCanal }: { nomeDoCanal: string }) {
  return (
    <main className="flex min-w-0 flex-1 flex-col bg-superficie">
      <header className="flex h-12 items-center gap-2 border-b border-borda px-4 font-semibold">
        <span className="text-suave">#</span>
        {nomeDoCanal}
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto p-4 select-text">
        {mensagens.map((m) => (
          <div key={m.id} className="flex gap-3">
            <Avatar nome={m.autor} />
            <div>
              <p>
                <span className="font-semibold">{m.autor}</span>
                <span className="ml-2 text-xs text-suave">{m.hora}</span>
              </p>
              <p className="text-texto/90">{m.texto}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 pt-0">
        <input
          placeholder={`Conversar em #${nomeDoCanal}`}
          className="w-full rounded-lg bg-elevado px-4 py-3 outline-none placeholder:text-suave"
        />
      </div>
    </main>
  )
}
