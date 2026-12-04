type SeparadorDeDiaProps = {
  texto: string
}

// Linha com "Hoje", "Ontem" ou a data, entre mensagens de dias diferentes.
export default function SeparadorDeDia({ texto }: SeparadorDeDiaProps) {
  return (
    <div role="separator" className="my-4 flex items-center gap-3 px-4">
      <div className="h-px flex-1 bg-borda" />
      <span className="text-xs font-semibold text-texto-apagado">{texto}</span>
      <div className="h-px flex-1 bg-borda" />
    </div>
  )
}
