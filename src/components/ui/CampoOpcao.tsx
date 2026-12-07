import { useId, type ReactNode } from 'react'

type Props<T extends string | number> = {
  rotulo: string
  opcoes: readonly { valor: T; rotulo: string }[]
  valor: T | null
  aoMudar: (valor: T) => void
  ajuda?: ReactNode
}

/*
  Escolha única em cartões de toque, e não em radio buttons pequenos: o docente
  preenche em pé, no laboratório, às vezes de luvas. Ver PRD, "Instruções
  Visuais" > "Layout".

  O cartão é um <label> com <input type="radio"> de verdade dentro. O input fica
  invisível, não removido: é ele que dá a navegação por setas, o foco e a leitura
  por leitor de tela. Um <div> com onClick perderia as três coisas.
*/
const CARTAO =
  'flex min-h-11 cursor-pointer items-center rounded border px-4 py-3 text-base ' +
  'transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ' +
  'has-[:focus-visible]:outline-tinta'

const ESCOLHIDO = 'border-tinta bg-tinta text-papel'
const LIVRE = 'border-traco bg-superficie text-tinta hover:border-tinta-media'

export function CampoOpcao<T extends string | number>({ rotulo, opcoes, valor, aoMudar, ajuda }: Props<T>) {
  const nome = useId()

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-base font-medium text-tinta">{rotulo}</legend>
      {ajuda && <div className="mb-1 text-sm text-tinta-media">{ajuda}</div>}

      {opcoes.map((opcao) => (
        <label
          key={opcao.valor}
          className={`${CARTAO} ${valor === opcao.valor ? ESCOLHIDO : LIVRE}`}
        >
          <input
            type="radio"
            name={nome}
            value={opcao.valor}
            checked={valor === opcao.valor}
            onChange={() => aoMudar(opcao.valor)}
            className="sr-only"
          />
          {opcao.rotulo}
        </label>
      ))}
    </fieldset>
  )
}
