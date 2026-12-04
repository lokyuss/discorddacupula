import { useEffect, type ReactNode } from 'react'

type JanelaProps = {
  titulo: string
  aoFechar: () => void
  children: ReactNode
  /** Janela mais larga (ex.: escolha de tela com miniaturas). */
  larga?: boolean
}

// Janela por cima do app (fecha clicando fora, no ✕ ou com Esc).
export default function Janela({ titulo, aoFechar, children, larga = false }: JanelaProps) {
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.key === 'Escape') aoFechar()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [aoFechar])

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-sombra/60 p-4" onClick={aoFechar}>
      <div
        role="dialog"
        aria-label={titulo}
        className={`w-full ${larga ? 'max-w-2xl' : 'max-w-sm'} rounded-lg bg-fundo-medio p-6 shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{titulo}</h2>
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="rounded px-2 text-texto-apagado hover:bg-fundo-hover hover:text-texto"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
