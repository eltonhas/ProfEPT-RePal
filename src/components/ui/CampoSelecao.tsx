import { useId } from 'react'

type Props = {
  rotulo: string
  /** O texto da opção vazia, que significa "não filtrar por isto". */
  vazio: string
  opcoes: readonly { valor: string; rotulo: string }[]
  valor: string
  aoMudar: (valor: string) => void
}

/*
  Lista suspensa nativa, para filtro.

  O resto do aplicativo escolhe em cartões de toque, porque o docente preenche o
  registro em pé no laboratório. Aqui é outra situação: o acervo é consulta, feita
  sentado, e os cartões de toque ocupariam a tela inteira antes do primeiro
  resultado aparecer. Um filtro precisa caber acima da lista que ele filtra.
*/
export function CampoSelecao({ rotulo, vazio, opcoes, valor, aoMudar }: Props) {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {rotulo}
      </label>
      <select
        id={id}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className="w-full rounded border border-traco bg-superficie px-3 py-2 text-base"
      >
        <option value="">{vazio}</option>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </div>
  )
}
