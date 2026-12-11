import type { IndiceDimensao } from '../../types/atividade'
import type { Agregado, ConversaNaPratica } from '../../types/resposta'

/*
  As quatro coisas que a pergunta 3 oferece ao estudante correspondem a seis das
  treze dimensões formativas que o docente marca. A correspondência está aqui, e
  não espalhada pela tela, porque é ela que torna este tema comparável.

  O tema "quem faz esse trabalho e em que condições" reúne três dimensões, e
  isso não é acaso: são as três que o corpus da pesquisa praticamente não
  registra. Reuni-las numa opção só do formulário do estudante evitou pedir a
  ele distinções que a própria pesquisa mostrou não circularem.
*/
const CORRESPONDENCIA: readonly {
  tema: ConversaNaPratica
  rotulo: string
  dimensoes: readonly IndiceDimensao[]
}[] = [
  { tema: 'residuo', rotulo: 'Resíduo e desperdício', dimensoes: [8] },
  { tema: 'qualidade', rotulo: 'Qualidade do produto e quem consome', dimensoes: [9] },
  { tema: 'custo', rotulo: 'Custo e preço', dimensoes: [10] },
  {
    tema: 'quem_trabalha',
    rotulo: 'Quem faz esse trabalho e em que condições',
    dimensoes: [11, 12, 13],
  },
]

type Props = {
  marcadasPeloDocente: readonly IndiceDimensao[]
  agregado: Agregado
}

export function ComparacaoConversa({ marcadasPeloDocente, agregado }: Props) {
  const nenhuma = agregado.q3.nenhuma

  return (
    <section className="border-t border-traco py-7">
      <h3 className="text-base font-medium">Conversa além do procedimento</h3>
      <p className="prosa mt-1 max-w-[60ch] text-sm text-tinta-media">
        De um lado, as dimensões formativas que você marcou no registro. Do outro, quantos
        estudantes disseram que a turma chegou a falar sobre cada uma.
      </p>

      <ul className="mt-5 flex flex-col gap-4">
        {CORRESPONDENCIA.map(({ tema, rotulo, dimensoes }) => {
          const marcada = dimensoes.some((d) => marcadasPeloDocente.includes(d))
          const relataram = agregado.q3.marcadas[tema] ?? 0

          return (
            <li key={tema} className="grid gap-1 sm:grid-cols-2 sm:gap-6">
              <p className="text-base">{rotulo}</p>
              <p className="flex flex-wrap gap-x-6 gap-y-1 text-base text-tinta-media">
                <span>{marcada ? 'Marquei no registro' : 'Não marquei'}</span>
                <span className="tabular-nums">
                  {relataram} de {agregado.total} relataram
                </span>
              </p>
            </li>
          )
        })}
      </ul>

      {nenhuma > 0 && (
        <p className="mt-5 text-sm text-tinta-media tabular-nums">
          {nenhuma === 1
            ? '1 estudante respondeu que não apareceu nenhuma delas.'
            : `${nenhuma} estudantes responderam que não apareceu nenhuma delas.`}
        </p>
      )}

      {/*
        As demais dimensões não entram neste confronto, e a ausência é decisão e
        não lacuna. As seis acima são assuntos, e dá para a turma relatar se
        apareceram. As outras são disposições — autonomia, senso crítico,
        responsabilidade —, e perguntar a um estudante se as desenvolveu seria
        pedir que ele se autoavalie: a resposta diria mais sobre o que ele acha
        que se espera dele do que sobre a aula. É a mesma razão pela qual o
        formulário não pergunta se a aula foi boa.
      */}
      <p className="prosa mt-5 max-w-[60ch] text-sm text-tinta-media">
        As demais dimensões que você marcou não aparecem aqui: não há como a turma relatar se
        desenvolveu autonomia ou senso crítico sem se autoavaliar. O acúmulo delas está no
        retorno do período.
      </p>
    </section>
  )
}
