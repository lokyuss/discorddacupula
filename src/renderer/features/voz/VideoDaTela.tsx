import { useEffect, useRef, useState } from 'react'
import type { ChamadaDeVoz } from '../../lib/voz'

type VideoDaTelaProps = {
  chamada: ChamadaDeVoz
  participanteId: string
  nome: string
  aoFechar: () => void
}

// A tela compartilhada de alguém, grande, com botão de tela cheia.
export default function VideoDaTela({ chamada, participanteId, nome, aoFechar }: VideoDaTelaProps) {
  const caixa = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [carregando, setCarregando] = useState(true)
  const [telaCheia, setTelaCheia] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    let parar: () => void = () => undefined
    // O vídeo pode demorar um pouco para chegar: tenta de novo até ligar.
    function tentar() {
      parar()
      parar = chamada.mostrarTela(participanteId, el!)
      const ligou = el!.srcObject !== null
      setCarregando(!ligou)
      return ligou
    }
    let intervalo: ReturnType<typeof setInterval> | undefined
    if (!tentar()) {
      intervalo = setInterval(() => {
        if (tentar()) clearInterval(intervalo)
      }, 500)
    }
    return () => {
      clearInterval(intervalo)
      parar()
    }
  }, [chamada, participanteId])

  useEffect(() => {
    const aoMudar = () => setTelaCheia(document.fullscreenElement === caixa.current)
    document.addEventListener('fullscreenchange', aoMudar)
    return () => document.removeEventListener('fullscreenchange', aoMudar)
  }, [])

  function alternarTelaCheia() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void caixa.current?.requestFullscreen()
  }

  return (
    <div ref={caixa} className="relative flex min-h-0 flex-1 items-center justify-center bg-sombra">
      {/* muted: o som da tela já toca pela chamada; aqui é só a imagem. */}
      <video ref={video} autoPlay playsInline muted className="h-full w-full object-contain" />
      {carregando && <p className="absolute text-sm text-texto-apagado">Carregando a tela de {nome}…</p>}
      <div className="absolute right-3 top-3 flex gap-2">
        <span className="rounded bg-fundo-escuro/80 px-2 py-1 text-sm">🖥 {nome}</span>
        <button
          type="button"
          onClick={alternarTelaCheia}
          className="rounded bg-fundo-escuro/80 px-2 py-1 text-sm hover:bg-fundo-hover"
        >
          {telaCheia ? 'Sair da tela cheia' : '⛶ Tela cheia'}
        </button>
        {!telaCheia && (
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar a tela"
            className="rounded bg-fundo-escuro/80 px-2 py-1 text-sm hover:bg-fundo-hover"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
