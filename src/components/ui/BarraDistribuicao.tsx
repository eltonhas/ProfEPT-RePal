type Props = {
  rotulo: string
  valor: number
  total: number
}

/*
  Uma linha de distribuição: o rótulo, o número absoluto e uma barra com a
  proporção.

  A barra é uma div com largura percentual, e não um gráfico de biblioteca. Não
  é economia de dependência: o que esta tela mostra são contagens de duas a
  vinte atividades, e uma biblioteca de gráficos traz consigo eixos, escalas e
  legendas que sugerem uma precisão que esse número de casos não tem.

  O número aparece em absoluto, "3 de 7", e nunca em percentual. Com sete
  atividades, "43%" dá à conta uma aparência de medida que ela não sustenta.

  Sem cor de estado: a barra usa tinta, como o resto da interface. Nenhuma
  distribuição aqui é melhor ou pior que outra, e colorir uma delas seria dizer
  ao docente qual resposta era a certa.
*/
export function BarraDistribuicao({ rotulo, valor, total }: Props) {
  const largura = total > 0 ? Math.round((valor / total) * 100) : 0

  return (
    <div>
      {/* O tamanho do texto vem de quem usa a barra, não daqui. */}
      <div className="mb-1 flex items-baseline justify-between gap-4">
        <span>{rotulo}</span>
        <span className="shrink-0 tabular-nums text-tinta-media">
          {valor} de {total}
        </span>
      </div>
      {/* A barra repete o que o número já diz, então fica fora da leitura de tela. */}
      <div className="h-1.5 rounded-full bg-traco" aria-hidden="true">
        <div className="h-1.5 rounded-full bg-tinta" style={{ width: `${largura}%` }} />
      </div>
    </div>
  )
}
