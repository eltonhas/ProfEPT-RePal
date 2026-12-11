type Contagem = {
  rotulo: string
  quantidade: number
}

type Props = {
  tema: string
  /** O que o docente registrou, com as mesmas palavras do formulário dele. */
  registrei: string
  /** Todas as opções da pergunta correspondente, inclusive as que ninguém marcou. */
  relatou: readonly Contagem[]
}

/*
  Um tema do confronto: o que o docente registrou de um lado, o que a turma
  relatou do outro.

  Os dois lados são texto, do mesmo tamanho e da mesma cor. Sem barra, sem
  percentual, sem seta entre eles, sem cor que distinga concordância de
  diferença. Qualquer um desses recursos transformaria a leitura em acerto e
  erro, e a primeira das regras invioláveis do PRD existe exatamente para
  impedir isso: a tela põe os dois registros lado a lado e não diz o que pensar
  deles.

  As opções que ninguém marcou aparecem com zero, em vez de sumir. Um zero é
  informação — principalmente no tema da conversa sobre o trabalho, que é onde
  a pesquisa encontrou o silêncio.
*/
export function ComparacaoLinha({ tema, registrei, relatou }: Props) {
  return (
    <section className="border-t border-traco py-7">
      <h3 className="text-base font-medium">{tema}</h3>

      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-sm text-tinta-media">O que registrei</p>
          <p className="mt-1.5 text-base">{registrei}</p>
        </div>

        <div>
          <p className="text-sm text-tinta-media">O que a turma relatou</p>
          <ul className="mt-1.5 flex flex-col gap-1 text-base">
            {relatou.map((item) => (
              <li key={item.rotulo} className="flex gap-3">
                <span className="w-6 shrink-0 text-right tabular-nums">{item.quantidade}</span>
                <span>{item.rotulo}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
