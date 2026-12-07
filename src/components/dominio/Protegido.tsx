import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Carregando } from '../ui/Carregando'
import { useSessao } from './Sessao'

/** Impede o acesso às telas do docente sem sessão. O estudante nunca passa por aqui. */
export function Protegido({ children }: { children: ReactNode }) {
  const { sessao, carregando } = useSessao()

  if (carregando) return <Carregando texto="Verificando a sessão" />
  if (!sessao) return <Navigate to="/" replace />

  return <>{children}</>
}
