import type { ReactNode } from 'react'

type Props = {
  /** 'pagina' para as telas largas; 'formulario' para as de coluna única. */
  largura?: 'pagina' | 'formulario'
  children: ReactNode
}

const LARGURAS = {
  pagina: 'max-w-pagina',
  formulario: 'max-w-formulario',
}

/*
  O corpo da tela: largura, centragem e respiros.

  Três telas não usam este componente, e cada uma por um motivo que não cabe num
  parâmetro: a de acesso respira mais no topo, porque o produto se apresenta
  ali; a do estudante tem barra fixa embaixo e precisa de folga para não ficar
  atrás dela; e a de falha do aplicativo é uma página de parada, não de trabalho.
*/
export function Pagina({ largura = 'pagina', children }: Props) {
  return <main className={`mx-auto ${LARGURAS[largura]} px-6 py-10 sm:px-10`}>{children}</main>
}
