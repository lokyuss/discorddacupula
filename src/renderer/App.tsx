import BarraDeServidores from './components/BarraDeServidores'
import ListaDeCanais from './components/ListaDeCanais'
import AreaDoChat from './components/AreaDoChat'
import ListaDeMembros from './components/ListaDeMembros'
import { servidores, canais, membros, mensagens } from './features/layout/dadosDeExemplo'

// Layout fixo da Etapa 1, ainda com dados de exemplo.
export default function App() {
  const servidorAtivo = servidores[0]
  const canalAtivo = canais[0]

  return (
    <div className="flex h-screen overflow-hidden">
      <BarraDeServidores servidores={servidores} servidorAtivoId={servidorAtivo.id} />
      <ListaDeCanais nomeDoServidor={servidorAtivo.nome} canais={canais} canalAtivoId={canalAtivo.id} />
      <AreaDoChat nomeDoCanal={canalAtivo.nome} mensagens={mensagens} />
      <ListaDeMembros membros={membros} />
    </div>
  )
}
