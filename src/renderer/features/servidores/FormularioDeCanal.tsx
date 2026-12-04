import { useState, type FormEvent } from 'react'
import { criarCanal, type Canal, type TipoCanal } from '../../lib/canais'
import CampoDeTexto from '../auth/CampoDeTexto'
import BotaoPrincipal from '../auth/BotaoPrincipal'
import Aviso from '../auth/Aviso'

type FormularioDeCanalProps = {
  servidorId: string
  aoCriar: (canal: Canal) => void
}

// Nome e tipo (texto ou voz) do canal novo.
export default function FormularioDeCanal({ servidorId, aoCriar }: FormularioDeCanalProps) {
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState<TipoCanal>('texto')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      aoCriar(await criarCanal(servidorId, nome, tipo))
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível criar o canal.')
      setCarregando(false)
    }
  }

  function opcao(valor: TipoCanal, rotulo: string, icone: string) {
    const marcado = tipo === valor
    return (
      <label
        className={`flex flex-1 cursor-pointer items-center gap-2 rounded border px-3 py-2 ${
          marcado ? 'border-destaque bg-fundo-hover' : 'border-borda hover:bg-fundo-hover'
        }`}
      >
        <input
          type="radio"
          name="tipo"
          value={valor}
          checked={marcado}
          onChange={() => setTipo(valor)}
          className="accent-destaque"
        />
        <span>{icone}</span>
        {rotulo}
      </label>
    )
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      {erro && <Aviso tipo="erro" texto={erro} />}
      <div className="flex gap-2">
        {opcao('texto', 'Texto', '#')}
        {opcao('voz', 'Voz', '🔊')}
      </div>
      <CampoDeTexto rotulo="Nome do canal" valor={nome} aoMudar={setNome} maximo={32} />
      <BotaoPrincipal texto="Criar canal" textoCarregando="Criando…" carregando={carregando} />
    </form>
  )
}
