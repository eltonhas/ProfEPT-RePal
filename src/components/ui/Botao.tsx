import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type VarianteDeBotao = 'primario' | 'secundario'

// min-h-11 são os 44 pixels de área de toque exigidos pelo PRD.
export const BOTAO_BASE =
  'inline-flex min-h-11 items-center justify-center rounded px-5 text-base font-medium ' +
  'transition-colors disabled:cursor-not-allowed disabled:opacity-45'

export const BOTAO_VARIANTES: Record<VarianteDeBotao, string> = {
  primario: 'bg-tinta text-papel hover:bg-tinta-media',
  secundario: 'border border-traco bg-superficie text-tinta hover:border-tinta',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variante?: VarianteDeBotao
}

/** Botão que executa uma ação. Para navegar, use BotaoLink. */
export function Botao({ children, variante = 'primario', className = '', ...resto }: Props) {
  return (
    <button className={`${BOTAO_BASE} ${BOTAO_VARIANTES[variante]} ${className}`} {...resto}>
      {children}
    </button>
  )
}
