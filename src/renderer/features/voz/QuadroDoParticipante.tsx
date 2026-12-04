import type { Participante } from '../../lib/voz'
import Avatar from '../../components/Avatar'

type QuadroDoParticipanteProps = {
  participante: Participante
  avatarUrl: string | null
  /** Se a pessoa está compartilhando, clicar mostra a tela dela grande. */
  aoVerTela?: () => void
}

// Um quadradinho por pessoa: avatar, nome, borda acesa quando fala, ícones de mudo e de tela.
export default function QuadroDoParticipante({ participante, avatarUrl, aoVerTela }: QuadroDoParticipanteProps) {
  const { nome, falando, microfoneLigado, compartilhandoTela, euMesmo } = participante
  const clicavel = compartilhandoTela && aoVerTela

  return (
    <button
      type="button"
      onClick={clicavel ? aoVerTela : undefined}
      disabled={!clicavel}
      title={clicavel ? `Ver a tela de ${nome}` : nome}
      className={`relative flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border-2 bg-fundo-medio p-3 transition-colors ${
        falando ? 'border-online' : 'border-transparent'
      } ${clicavel ? 'cursor-pointer hover:bg-fundo-hover' : 'cursor-default'}`}
    >
      <div className="scale-150">
        <Avatar nome={nome} url={avatarUrl} />
      </div>
      <span className="mt-2 max-w-full truncate text-sm font-semibold">
        {nome}
        {euMesmo && <span className="font-normal text-texto-apagado"> (você)</span>}
      </span>
      <div className="absolute bottom-2 right-2 flex gap-1 text-sm">
        {compartilhandoTela && (
          <span title="Compartilhando a tela" aria-label="Compartilhando a tela" className="rounded bg-destaque px-1.5 text-texto-no-destaque">
            🖥 AO VIVO
          </span>
        )}
        {!microfoneLigado && (
          <span title="Microfone desligado" aria-label="Microfone desligado" className="rounded bg-fundo-escuro px-1.5 text-erro">
            🔇
          </span>
        )}
      </div>
    </button>
  )
}
