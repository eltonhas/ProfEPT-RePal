import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  /**
   * 'alerta' é reservado a falha do sistema. Nunca se aplica ao que o docente
   * ou a turma registraram: ver as regras invioláveis no PRD.
   */
  tom?: 'neutro' | 'alerta'
  titulo?: string
}

const TONS = {
  neutro: 'border-traco bg-superficie text-tinta-media',
  alerta: 'border-alerta/25 bg-alerta-fundo text-alerta',
}

/** Bloco de mensagem: título opcional e texto. Não decide o que dizer nem quando aparecer. */
export function Aviso({ children, tom = 'neutro', titulo }: Props) {
  return (
    <div
      className={`prosa rounded border p-4 text-sm ${TONS[tom]}`}
      role={tom === 'alerta' ? 'alert' : 'status'}
    >
      {titulo && <p className="mb-1 font-medium">{titulo}</p>}
      <div>{children}</div>
    </div>
  )
}
