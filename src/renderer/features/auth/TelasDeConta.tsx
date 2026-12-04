import { useState } from 'react'
import TelaDeEntrar from './TelaDeEntrar'
import TelaDeCadastrar from './TelaDeCadastrar'

// Alterna entre "entrar" e "cadastrar" para quem não está logado.
export default function TelasDeConta() {
  const [tela, setTela] = useState<'entrar' | 'cadastrar'>('entrar')
  const [aviso, setAviso] = useState('')

  if (tela === 'cadastrar') {
    return (
      <TelaDeCadastrar
        irParaEntrar={() => setTela('entrar')}
        aoPrecisarConfirmar={(email) => {
          setAviso(`Conta criada! Confira seu e-mail (${email}) e clique no link de confirmação antes de entrar.`)
          setTela('entrar')
        }}
      />
    )
  }

  return (
    <TelaDeEntrar
      avisoInicial={aviso}
      irParaCadastro={() => {
        setAviso('')
        setTela('cadastrar')
      }}
    />
  )
}
