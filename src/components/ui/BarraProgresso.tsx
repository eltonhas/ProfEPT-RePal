type Props = {
  passo: number
  total: number
}

/*
  Indica em que passo do formulário o docente está. Não é medidor de desempenho
  e não avalia nada do que foi registrado: é navegação, e por isso usa a cor de
  tinta, como o resto da interface, e nunca cor de estado.
*/
export function BarraProgresso({ passo, total }: Props) {
  return (
    <div>
      <p className="mb-2 text-sm text-tinta-media">
        Passo {passo} de {total}
      </p>
      <div
        className="flex gap-1"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={passo}
        aria-label={`Passo ${passo} de ${total}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full ${i < passo ? 'bg-tinta' : 'bg-traco'}`}
          />
        ))}
      </div>
    </div>
  )
}
