import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { BOTAO_BASE, BOTAO_VARIANTES, type VarianteDeBotao } from './Botao'

type Props = {
  para: string
  children: ReactNode
  variante?: VarianteDeBotao
  className?: string
}

/*
  Tem cara de botão e é um link de verdade.

  Quem navega é <a>, não <button>: assim funciona abrir em outra aba, voltar
  pelo botão do navegador e a leitura por leitor de tela, que anuncia destino e
  não ação. Divide o estilo com Botao para que os dois nunca divirjam.
*/
export function BotaoLink({ para, children, variante = 'primario', className = '' }: Props) {
  return (
    <Link to={para} className={`${BOTAO_BASE} ${BOTAO_VARIANTES[variante]} ${className}`}>
      {children}
    </Link>
  )
}
