// O que a ponte (preload) expõe para a interface, em window.cupula.
// Este arquivo só tem tipos e nomes; é usado pelo main, pelo preload e pelo lib/.

export const CANAIS_IPC = {
  listarFontes: 'tela:listar-fontes',
  escolherFonte: 'tela:escolher-fonte'
} as const

export type FonteDeTela = {
  id: string
  nome: string
  tipo: 'tela' | 'janela'
  /** Imagem pequena da tela/janela (data URL), para mostrar na escolha. */
  miniatura: string
}

export type ApiCupula = {
  tela: {
    listarFontes(): Promise<FonteDeTela[]>
    escolherFonte(id: string): Promise<void>
  }
}
