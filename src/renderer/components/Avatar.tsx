type Props = { nome: string; online?: boolean; tamanho?: 'p' | 'm' }

export default function Avatar({ nome, online, tamanho = 'm' }: Props) {
  const dimensao = tamanho === 'p' ? 'size-8 text-xs' : 'size-10 text-sm'
  return (
    <div className="relative shrink-0">
      <div className={`${dimensao} grid place-items-center rounded-full bg-elevado font-semibold text-destaque`}>
        {nome.slice(0, 1).toUpperCase()}
      </div>
      {online !== undefined && (
        <span
          className={`absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full border-[3px] border-painel ${
            online ? 'bg-online' : 'bg-suave'
          }`}
        />
      )}
    </div>
  )
}
