type BarraDeControlesProps = {
  microfoneLigado: boolean
  compartilhando: boolean
  ocupado: boolean
  aoAlternarMicrofone: () => void
  aoCompartilhar: () => void
  aoPararDeCompartilhar: () => void
  aoSair: () => void
}

const botao = 'rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-60'

// Microfone, compartilhar tela e sair.
export default function BarraDeControles({
  microfoneLigado,
  compartilhando,
  ocupado,
  aoAlternarMicrofone,
  aoCompartilhar,
  aoPararDeCompartilhar,
  aoSair
}: BarraDeControlesProps) {
  return (
    <div className="flex shrink-0 items-center justify-center gap-3 border-t border-borda bg-fundo-escuro p-3">
      <button
        type="button"
        onClick={aoAlternarMicrofone}
        disabled={ocupado}
        aria-pressed={microfoneLigado}
        className={`${botao} ${microfoneLigado ? 'bg-fundo-hover text-texto hover:bg-borda' : 'bg-erro text-fundo-escuro hover:opacity-90'}`}
      >
        {microfoneLigado ? '🎤 Desligar microfone' : '🔇 Ligar microfone'}
      </button>
      {compartilhando ? (
        <button
          type="button"
          onClick={aoPararDeCompartilhar}
          disabled={ocupado}
          className={`${botao} bg-destaque text-texto-no-destaque hover:bg-destaque-forte`}
        >
          ⏹ Parar de compartilhar
        </button>
      ) : (
        <button
          type="button"
          onClick={aoCompartilhar}
          disabled={ocupado}
          className={`${botao} bg-fundo-hover text-texto hover:bg-borda`}
        >
          🖥 Compartilhar tela
        </button>
      )}
      <button type="button" onClick={aoSair} className={`${botao} bg-erro text-fundo-escuro hover:opacity-90`}>
        📞 Sair
      </button>
    </div>
  )
}
