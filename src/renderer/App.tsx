import { useState } from 'react'
import BarraDeServidores from './components/BarraDeServidores'
import ListaDeCanais from './components/ListaDeCanais'
import AreaDoChat from './components/AreaDoChat'
import ListaDeMembros from './components/ListaDeMembros'
import { servidores, canais } from './lib/dadosDeExemplo'

export default function App() {
  const [servidorId, setServidorId] = useState(servidores[0].id)
  const [canalId, setCanalId] = useState<string>(canais[0].id)

  const servidor = servidores.find((s) => s.id === servidorId)!
  const canal = canais.find((c) => c.id === canalId)!

  return (
    <div className="flex h-full">
      <BarraDeServidores selecionado={servidorId} aoSelecionar={setServidorId} />
      <ListaDeCanais nomeDoServidor={servidor.nome} selecionado={canalId} aoSelecionar={setCanalId} />
      <AreaDoChat nomeDoCanal={canal.nome} />
      <ListaDeMembros />
    </div>
  )
}
