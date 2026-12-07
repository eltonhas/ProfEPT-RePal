import { useId, type ReactNode } from 'react'

type Props<T extends string | number> = {
  rotulo: string
  opcoes: readonly { valor: T; rotulo: string }[]
  valores: readonly T[]
  aoMudar: (valores: T[]) => void
  ajuda?: ReactNode
}

/*
  Marcação múltipla, nos mesmos cartões de toque da escolha única.

  Este componente não conhece opção exclusiva: a pergunta 3 do formulário do
  estudante tem uma ("não apareceu nenhuma delas"), e a lista de dimensões não
  tem. Quem sabe disso é a tela, e a regra fica lá. Um componente que tentasse
  cobrir os dois casos ganharia uma prop a mais para servir a um uso só.
*/
const CARTAO =
  'flex min-h-11 cursor-pointer items-start gap-3 rounded border px-4 py-3 text-base ' +
  'transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ' +
  'has-[:focus-visible]:outline-tinta'

const MARCADO = 'border-tinta bg-tinta text-papel'
const LIVRE = 'border-traco bg-superficie text-tinta hover:border-tinta-media'

export function CampoMultiplo<T extends string | number>({
  rotulo,
  opcoes,
  valores,
  aoMudar,
  ajuda,
}: Props<T>) {
  const nome = useId()

  function alternar(valor: T) {
    aoMudar(valores.includes(valor) ? valores.filter((v) => v !== valor) : [...valores, valor])
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-base font-medium text-tinta">{rotulo}</legend>
      {ajuda && <div className="mb-1 text-sm text-tinta-media">{ajuda}</div>}

      {opcoes.map((opcao) => {
        const marcado = valores.includes(opcao.valor)
        return (
          <label key={opcao.valor} className={`${CARTAO} ${marcado ? MARCADO : LIVRE}`}>
            <input
              type="checkbox"
              name={`${nome}-${opcao.valor}`}
              checked={marcado}
              onChange={() => alternar(opcao.valor)}
              className="sr-only"
            />
            <span aria-hidden="true" className="mt-0.5 shrink-0 font-medium">
              {marcado ? '✓' : '○'}
            </span>
            <span>{opcao.rotulo}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
