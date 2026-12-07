import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variante?: 'primario' | 'secundario'
}

// min-h-11 são os 44 pixels de área de toque exigidos pelo PRD.
const BASE =
  'min-h-11 rounded px-5 text-base font-medium transition-colors ' +
  'disabled:cursor-not-allowed disabled:opacity-45'

const VARIANTES = {
  primario: 'bg-tinta text-papel hover:bg-tinta-media',
  secundario: 'border border-traco bg-superficie text-tinta hover:border-tinta',
}

export function Botao({ children, variante = 'primario', className = '', ...resto }: Props) {
  return (
    <button className={`${BASE} ${VARIANTES[variante]} ${className}`} {...resto}>
      {children}
    </button>
  )
}
