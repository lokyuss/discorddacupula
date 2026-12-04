type CampoDeTextoProps = {
  rotulo: string
  tipo?: 'text' | 'email' | 'password' | 'url'
  valor: string
  aoMudar: (valor: string) => void
  autoComplete?: string
  obrigatorio?: boolean
  minimo?: number
  maximo?: number
  dica?: string
}

// Um campo de formulário com rótulo, no estilo da Cúpula.
export default function CampoDeTexto({
  rotulo,
  tipo = 'text',
  valor,
  aoMudar,
  autoComplete,
  obrigatorio = true,
  minimo,
  maximo,
  dica
}: CampoDeTextoProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-texto-apagado">
        {rotulo}
      </span>
      <input
        type={tipo}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        autoComplete={autoComplete}
        required={obrigatorio}
        minLength={minimo}
        maxLength={maximo}
        className="w-full select-text rounded border border-borda bg-fundo-escuro px-3 py-2 text-texto outline-none focus:border-destaque"
      />
      {dica && <span className="mt-1 block text-xs text-texto-apagado">{dica}</span>}
    </label>
  )
}
