import type { ReactNode } from 'react'

type Props = {
  titulo: string
  /** 'pequeno' é para sanfona dentro de cartão; 'normal', para seção de página. */
  tamanho?: 'normal' | 'pequeno'
  /** Abre já expandida. Use só na primeira de uma lista, para a página não abrir vazia. */
  aberta?: boolean
  children: ReactNode
}

/*
  Um bloco que abre ao clique, com o título sempre visível.

  É <details> nativo, e não um componente com estado. Três coisas vêm de graça
  com isso: funciona pelo teclado sem nenhuma linha a mais, continua aberto e
  fechado com o JavaScript desligado, e o Ctrl+F do navegador encontra o texto
  escondido e abre o bloco sozinho — o que um bloco controlado por estado não
  faz, e é justamente o que alguém procurando uma resposta vai tentar.

  O triângulo do navegador é escondido e substituído por uma seta que gira, para
  que o indicador seja o mesmo em todos eles.
*/
const TITULO = {
  normal: 'text-base font-medium',
  pequeno: 'text-sm text-tinta-media',
}

export function Sanfona({ titulo, tamanho = 'normal', aberta = false, children }: Props) {
  return (
    <details open={aberta} className="group border-t border-traco">
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden ${TITULO[tamanho]}`}
      >
        <span>{titulo}</span>
        <svg
          viewBox="0 0 16 16"
          className="size-4 shrink-0 text-tinta-media transition-transform group-open:rotate-90"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3l5 5-5 5" />
        </svg>
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  )
}
