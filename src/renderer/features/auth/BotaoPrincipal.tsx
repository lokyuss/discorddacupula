type BotaoPrincipalProps = {
  texto: string
  textoCarregando: string
  carregando: boolean
}

// Botão âmbar de enviar formulário. Fica desativado enquanto carrega.
export default function BotaoPrincipal({ texto, textoCarregando, carregando }: BotaoPrincipalProps) {
  return (
    <button
      type="submit"
      disabled={carregando}
      className="w-full rounded bg-destaque py-2 font-semibold text-texto-no-destaque hover:bg-destaque-forte disabled:cursor-not-allowed disabled:opacity-60"
    >
      {carregando ? textoCarregando : texto}
    </button>
  )
}
