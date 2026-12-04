import Avatar from '../../components/Avatar'
import { hora } from './datas'

type ItemDeMensagemProps = {
  autorNome: string
  autorAvatarUrl: string | null
  conteudo: string
  criadoEm: string
  /** true: continuação do mesmo autor (sem repetir avatar e nome). */
  agrupada: boolean
  estado?: 'enviando' | 'erro'
  erro?: string
  aoTentarDeNovo?: () => void
  aoDescartar?: () => void
}

// Uma mensagem do chat. Agrupada, mostra só o texto (a hora aparece ao passar o mouse).
export default function ItemDeMensagem({
  autorNome,
  autorAvatarUrl,
  conteudo,
  criadoEm,
  agrupada,
  estado,
  erro,
  aoTentarDeNovo,
  aoDescartar
}: ItemDeMensagemProps) {
  const texto = (
    <p
      className={`select-text whitespace-pre-wrap break-words ${estado === 'enviando' ? 'opacity-50' : ''} ${
        estado === 'erro' ? 'text-erro' : ''
      }`}
    >
      {conteudo}
    </p>
  )

  const avisoDeEstado =
    estado === 'enviando' ? (
      <p className="text-xs text-texto-apagado">Enviando…</p>
    ) : estado === 'erro' ? (
      <p className="flex flex-wrap items-center gap-2 text-xs text-erro">
        <span>{erro ?? 'Não foi enviada.'}</span>
        <button type="button" onClick={aoTentarDeNovo} className="font-semibold text-destaque-texto hover:underline">
          Tentar de novo
        </button>
        <button type="button" onClick={aoDescartar} className="text-texto-apagado hover:underline">
          Descartar
        </button>
      </p>
    ) : null

  if (agrupada) {
    return (
      <div className="group flex gap-3 px-4 py-0.5 hover:bg-fundo-hover/40">
        <span className="invisible w-9 shrink-0 pt-1 text-right text-[10px] text-texto-apagado group-hover:visible">
          {hora(criadoEm)}
        </span>
        <div className="min-w-0 flex-1">
          {texto}
          {avisoDeEstado}
        </div>
      </div>
    )
  }

  return (
    <div className="mt-3 flex gap-3 px-4 py-0.5 hover:bg-fundo-hover/40">
      <Avatar nome={autorNome} url={autorAvatarUrl} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="truncate font-semibold text-destaque-texto">{autorNome}</span>
          <span className="shrink-0 text-xs text-texto-apagado">{hora(criadoEm)}</span>
        </div>
        {texto}
        {avisoDeEstado}
      </div>
    </div>
  )
}
