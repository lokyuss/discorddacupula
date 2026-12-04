import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

type CaixaDeEnvioProps = {
  nomeDoCanal: string
  aoEnviar: (texto: string) => void
}

const MAXIMO = 2000
const ALTURA_MAXIMA = 200 // px; depois disso a caixa rola por dentro

// Enter envia, Shift+Enter quebra linha. Mensagem vazia não é enviada.
export default function CaixaDeEnvio({ nomeDoCanal, aoEnviar }: CaixaDeEnvioProps) {
  const [texto, setTexto] = useState('')
  const campo = useRef<HTMLTextAreaElement>(null)

  // A caixa cresce conforme o texto (até um limite).
  useLayoutEffect(() => {
    const el = campo.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, ALTURA_MAXIMA)}px`
  }, [texto])

  function enviar() {
    if (!texto.trim()) return
    aoEnviar(texto)
    setTexto('')
    campo.current?.focus()
  }

  function aoApertarTecla(e: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: não envia no meio de um acento/emoji sendo digitado.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      enviar()
    }
  }

  const restante = MAXIMO - texto.length

  return (
    <form
      className="px-4 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        enviar()
      }}
    >
      <div className="rounded-lg bg-fundo-hover px-4 py-3 focus-within:ring-2 focus-within:ring-destaque">
        <textarea
          ref={campo}
          rows={1}
          value={texto}
          maxLength={MAXIMO}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={aoApertarTecla}
          placeholder={`Conversar em #${nomeDoCanal}`}
          aria-label={`Mensagem para #${nomeDoCanal}`}
          autoFocus
          className="block w-full resize-none bg-transparent text-texto outline-none placeholder:text-texto-apagado"
        />
      </div>
      <p className="mt-1 flex justify-between text-[11px] text-texto-apagado">
        <span>Enter envia · Shift+Enter quebra a linha</span>
        {restante <= 200 && <span className={restante <= 0 ? 'text-erro' : ''}>{restante}</span>}
      </p>
    </form>
  )
}
