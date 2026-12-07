type Props = {
  recebidas: number
  presentes: number
}

/*
  Quantas respostas chegaram, em número absoluto.

  Sem porcentagem, sem barra e sem cor: uma taxa baixa não é desempenho ruim do
  docente, e qualquer tratamento visual que sugerisse isso contrariaria a
  primeira das regras invioláveis do PRD. É contagem, e nada mais.
*/
export function TaxaResposta({ recebidas, presentes }: Props) {
  if (recebidas === 0) return <span>Nenhuma resposta ainda</span>
  return (
    <span>
      {recebidas} de {presentes} responderam
    </span>
  )
}
