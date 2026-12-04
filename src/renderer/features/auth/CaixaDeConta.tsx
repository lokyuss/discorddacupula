import type { ReactNode } from 'react'

type CaixaDeContaProps = {
  titulo: string
  subtitulo: string
  children: ReactNode
}

// Fundo e cartão central usados pelas telas de entrar e de cadastrar.
export default function CaixaDeConta({ titulo, subtitulo, children }: CaixaDeContaProps) {
  return (
    <main className="flex h-screen items-center justify-center bg-fundo-escuro p-4">
      <div className="w-full max-w-sm rounded-lg bg-fundo-medio p-8 shadow-xl">
        <h1 className="text-center text-2xl font-bold">{titulo}</h1>
        <p className="mb-6 mt-1 text-center text-sm text-texto-apagado">{subtitulo}</p>
        {children}
      </div>
    </main>
  )
}
