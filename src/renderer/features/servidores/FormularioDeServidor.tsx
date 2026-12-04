import { useState, type FormEvent } from 'react'
import { criarServidor, entrarPorConvite, type Servidor } from '../../lib/servidores'
import CampoDeTexto from '../auth/CampoDeTexto'
import BotaoPrincipal from '../auth/BotaoPrincipal'
import Aviso from '../auth/Aviso'

type FormularioDeServidorProps = {
  /** Chamado com o servidor criado ou em que a pessoa entrou. */
  aoConcluir: (servidor: Servidor) => void
}

// Duas abas: criar um servidor novo ou entrar com um código de convite.
// Usado na janela do botão "+" e na tela de boas-vindas.
export default function FormularioDeServidor({ aoConcluir }: FormularioDeServidorProps) {
  const [aba, setAba] = useState<'criar' | 'entrar'>('criar')
  const [nome, setNome] = useState('')
  const [codigo, setCodigo] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  function trocarAba(nova: 'criar' | 'entrar') {
    setAba(nova)
    setErro('')
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      const servidor = aba === 'criar' ? await criarServidor(nome) : await entrarPorConvite(codigo)
      aoConcluir(servidor)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Algo deu errado. Tente de novo.')
      setCarregando(false)
    }
  }

  function estiloDaAba(qual: 'criar' | 'entrar') {
    return `flex-1 rounded py-1.5 text-sm font-semibold ${
      aba === qual ? 'bg-fundo-hover text-texto' : 'text-texto-apagado hover:text-texto'
    }`
  }

  return (
    <div>
      <div className="mb-4 flex gap-1 rounded bg-fundo-escuro p-1">
        <button type="button" className={estiloDaAba('criar')} onClick={() => trocarAba('criar')}>
          Criar servidor
        </button>
        <button type="button" className={estiloDaAba('entrar')} onClick={() => trocarAba('entrar')}>
          Entrar com convite
        </button>
      </div>
      <form onSubmit={enviar} className="space-y-4">
        {erro && <Aviso tipo="erro" texto={erro} />}
        {aba === 'criar' ? (
          <CampoDeTexto
            rotulo="Nome do servidor"
            valor={nome}
            aoMudar={setNome}
            maximo={50}
            dica="Ele já vem com os canais “geral” (texto) e “Geral” (voz)."
          />
        ) : (
          <CampoDeTexto
            rotulo="Código de convite"
            valor={codigo}
            aoMudar={setCodigo}
            maximo={8}
            minimo={8}
            dica="8 caracteres, ex.: K7M2QX9A. Peça a um membro do servidor."
          />
        )}
        <BotaoPrincipal
          texto={aba === 'criar' ? 'Criar' : 'Entrar'}
          textoCarregando={aba === 'criar' ? 'Criando…' : 'Entrando…'}
          carregando={carregando}
        />
      </form>
    </div>
  )
}
