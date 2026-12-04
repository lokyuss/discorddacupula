import type { ReactNode } from 'react'
import type { Servidor } from '../../lib/servidores'
import FormularioDeServidor from './FormularioDeServidor'

type TelaDeBoasVindasProps = {
  aoConcluir: (servidor: Servidor) => void
  /** O painel do usuário (para poder sair ou editar o perfil daqui também). */
  painel: ReactNode
}

// Mostrada quando a pessoa ainda não está em nenhum servidor.
export default function TelaDeBoasVindas({ aoConcluir, painel }: TelaDeBoasVindasProps) {
  return (
    <main className="flex h-screen flex-col bg-fundo-escuro">
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-lg bg-fundo-medio p-8 shadow-xl">
          <h1 className="text-center text-2xl font-bold">Bem-vindo à Cúpula!</h1>
          <p className="mb-6 mt-1 text-center text-sm text-texto-apagado">
            Você ainda não está em nenhum servidor. Crie o seu ou entre com um convite.
          </p>
          <FormularioDeServidor aoConcluir={aoConcluir} />
        </div>
      </div>
      <div className="w-60">{painel}</div>
    </main>
  )
}
