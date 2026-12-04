// Segurança: responde se um endereço é do PRÓPRIO app.
//
// - Em desenvolvimento (npm run dev), o app vem de ELECTRON_RENDERER_URL (ex.: http://localhost:5173).
// - No app instalado, vem de um arquivo local (file://.../renderer/index.html).
//
// Usado para impedir que a janela troque para um site de fora e para recusar pedidos
// (como a lista de telas) que não venham da interface do app.
import { join } from 'path'
import { pathToFileURL } from 'url'

const ENDERECO_DEV = process.env['ELECTRON_RENDERER_URL']
const ARQUIVO_DO_APP = pathToFileURL(join(__dirname, '../renderer/index.html')).href

export function ehEnderecoDoApp(endereco: string): boolean {
  let url: URL
  try {
    url = new URL(endereco)
  } catch {
    return false
  }

  if (ENDERECO_DEV) {
    return url.origin === new URL(ENDERECO_DEV).origin
  }

  // Ignora #âncora e ?parâmetros: o que importa é ser o mesmo arquivo.
  url.hash = ''
  url.search = ''
  return url.protocol === 'file:' && url.href === ARQUIVO_DO_APP
}
