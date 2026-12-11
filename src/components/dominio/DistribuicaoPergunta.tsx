import { BarraDistribuicao } from '../ui/BarraDistribuicao'

type Props = {
  pergunta: string
  opcoes: readonly { valor: string; rotulo: string }[]
  /** O que o banco devolveu para este campo: valor → número de atividades. */
  contagens: Record<string, number> | undefined
  total: number
}

/*
  A distribuição de um campo do registro: a pergunta como foi feita ao docente e
  uma barra por opção.

  Todas as opções aparecem, inclusive as que ficaram em zero. Omitir as zeradas
  esconderia o achado mais direto que esta tela tem a oferecer: a opção que o
  docente nunca escolheu no semestre inteiro.

  A pergunta é a mesma do formulário de registro, palavra por palavra. Reescrevê-la
  aqui em forma de conclusão — "em cinco atividades o roteiro veio pronto" — seria
  devolver ao docente um juízo no lugar do dado.
*/
export function DistribuicaoPergunta({ pergunta, opcoes, contagens, total }: Props) {
  return (
    <div>
      <p className="mb-2 text-sm text-tinta-media">{pergunta}</p>
      <div className="space-y-2 text-sm">
        {opcoes.map((o) => (
          <BarraDistribuicao
            key={o.valor}
            rotulo={o.rotulo}
            valor={contagens?.[o.valor] ?? 0}
            total={total}
          />
        ))}
      </div>
    </div>
  )
}
