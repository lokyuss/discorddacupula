import { useEffect, useState } from 'react'
import { aoMudarSessao, usuarioAtual, type Usuario } from '../../lib/auth'

/**
 * Quem está logado agora.
 * - undefined: ainda descobrindo (mostrar a tela de carregamento)
 * - null: ninguém logado
 * - Usuario: logado
 * Troca sozinho quando a pessoa entra ou sai.
 */
export function useSessao(): Usuario | null | undefined {
  const [usuario, setUsuario] = useState<Usuario | null | undefined>(undefined)

  useEffect(() => {
    let ativo = true
    const pararDeOuvir = aoMudarSessao((novo) => {
      if (ativo) setUsuario(novo)
    })
    // Garantia extra: se o aviso inicial demorar, pergunta direto.
    usuarioAtual()
      .then((atual) => {
        if (ativo) setUsuario((antes) => (antes === undefined ? atual : antes))
      })
      .catch(() => {
        if (ativo) setUsuario((antes) => (antes === undefined ? null : antes))
      })
    return () => {
      ativo = false
      pararDeOuvir()
    }
  }, [])

  return usuario
}
