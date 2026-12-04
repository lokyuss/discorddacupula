import { useState } from 'react'
import type { ChamadaDeVoz, Participante } from '../../lib/voz'
import Aviso from '../auth/Aviso'
import QuadroDoParticipante from './QuadroDoParticipante'
import VideoDaTela from './VideoDaTela'
import JanelaDeCompartilhar from './JanelaDeCompartilhar'
import BarraDeControles from './BarraDeControles'

type TelaDaChamadaProps = {
  chamada: ChamadaDeVoz
  participantes: Participante[]
  /** id do usuário → foto (vem da lista de membros do servidor). */
  avatares: Map<string, string | null>
  aoSair: () => void
}

// A chamada: quadradinhos dos participantes, a tela de alguém em destaque e os controles.
export default function TelaDaChamada({ chamada, participantes, avatares, aoSair }: TelaDaChamadaProps) {
  const [vendoTelaDe, setVendoTelaDe] = useState<string | null>(null)
  const [escolhendoTela, setEscolhendoTela] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  const eu = participantes.find((p) => p.euMesmo)
  // Se a pessoa parou de compartilhar ou saiu, fecha a tela dela.
  const emDestaque = participantes.find((p) => p.id === vendoTelaDe && p.compartilhandoTela) ?? null

  async function executar(acao: () => Promise<void>) {
    setErro('')
    setOcupado(true)
    try {
      await acao()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Algo deu errado.')
    } finally {
      setOcupado(false)
    }
  }

  const quadros = participantes.map((p) => (
    <QuadroDoParticipante
      key={p.id}
      participante={p}
      avatarUrl={avatares.get(p.id) ?? null}
      aoVerTela={() => setVendoTelaDe(p.id)}
    />
  ))

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {erro && (
        <div className="px-4 pt-3">
          <Aviso tipo="erro" texto={erro} />
        </div>
      )}
      {emDestaque ? (
        <>
          <VideoDaTela
            chamada={chamada}
            participanteId={emDestaque.id}
            nome={emDestaque.euMesmo ? 'você' : emDestaque.nome}
            aoFechar={() => setVendoTelaDe(null)}
          />
          <div className="flex shrink-0 gap-2 overflow-x-auto p-2 [&>*]:w-40 [&>*]:shrink-0">{quadros}</div>
        </>
      ) : (
        <div className="grid flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 overflow-y-auto p-4">
          {quadros}
        </div>
      )}
      <BarraDeControles
        microfoneLigado={eu?.microfoneLigado ?? false}
        compartilhando={eu?.compartilhandoTela ?? false}
        ocupado={ocupado}
        aoAlternarMicrofone={() => executar(() => chamada.ligarMicrofone(!(eu?.microfoneLigado ?? false)))}
        aoCompartilhar={() => setEscolhendoTela(true)}
        aoPararDeCompartilhar={() => executar(() => chamada.compartilharTela(false))}
        aoSair={aoSair}
      />
      {escolhendoTela && <JanelaDeCompartilhar chamada={chamada} aoFechar={() => setEscolhendoTela(false)} />}
    </div>
  )
}
