import type { Voz } from './useChamada'

type PainelDeVozProps = {
  voz: Voz
}

// Faixa acima do painel do usuário enquanto a pessoa está numa chamada
// (aparece mesmo lendo um canal de texto ou em outro servidor).
export default function PainelDeVoz({ voz }: PainelDeVozProps) {
  const { estado } = voz
  if (estado.tipo === 'fora') return null

  const eu = voz.participantes.find((p) => p.euMesmo)
  const conectada = estado.tipo === 'conectada'

  return (
    <div className="flex items-center gap-2 border-t border-borda bg-fundo-escuro/60 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className={`text-xs font-bold ${conectada ? 'text-online' : 'text-texto-apagado'}`}>
          {conectada ? 'Conectado na voz' : 'Conectando…'}
        </p>
        <p className="truncate text-xs text-texto-apagado" title={estado.canal.nome}>
          🔊 {estado.canal.nome}
        </p>
      </div>
      {conectada && eu && (
        <button
          type="button"
          onClick={() => void estado.chamada.ligarMicrofone(!eu.microfoneLigado).catch(() => undefined)}
          title={eu.microfoneLigado ? 'Desligar microfone' : 'Ligar microfone'}
          aria-label={eu.microfoneLigado ? 'Desligar microfone' : 'Ligar microfone'}
          className="rounded p-1.5 hover:bg-fundo-hover"
        >
          {eu.microfoneLigado ? '🎤' : '🔇'}
        </button>
      )}
      <button
        type="button"
        onClick={() => void voz.sair()}
        title="Sair da chamada"
        aria-label="Sair da chamada"
        className="rounded p-1.5 text-erro hover:bg-fundo-hover"
      >
        📞
      </button>
    </div>
  )
}
