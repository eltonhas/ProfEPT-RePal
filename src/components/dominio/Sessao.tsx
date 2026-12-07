import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { aoMudarSessao, obterSessao } from '../../services/auth'

type Estado = {
  sessao: Session | null
  /** Verdadeiro até a primeira leitura da sessão terminar. */
  carregando: boolean
}

const Contexto = createContext<Estado>({ sessao: null, carregando: true })

/**
 * Lê a sessão uma única vez na aplicação inteira e a mantém atualizada.
 * Sem isto, cada tela que precisa saber quem está logado abriria a sua própria
 * assinatura e o estado poderia divergir entre elas.
 */
export function SessaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ sessao: null, carregando: true })

  useEffect(() => {
    let ativo = true

    obterSessao().then((sessao) => {
      if (ativo) setEstado({ sessao, carregando: false })
    })

    const cancelarAssinatura = aoMudarSessao((sessao) => {
      if (ativo) setEstado({ sessao, carregando: false })
    })

    return () => {
      ativo = false
      cancelarAssinatura()
    }
  }, [])

  return <Contexto.Provider value={estado}>{children}</Contexto.Provider>
}

export function useSessao(): Estado {
  return useContext(Contexto)
}
