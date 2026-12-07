import { useId } from 'react'

type Props = {
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  tipo?: 'text' | 'email' | 'date' | 'number'
  min?: number
  max?: number
  /** Ausente, o campo é de uma linha; presente, vira área de texto com essa altura. */
  linhas?: number
  ajuda?: string
  placeholder?: string
  autoComplete?: string
  obrigatorio?: boolean
}

const ESTILO =
  'w-full min-h-11 rounded border border-traco bg-superficie px-3 py-2 text-base ' +
  'text-tinta placeholder:text-tinta-media/60'

export function CampoTexto({
  rotulo,
  valor,
  aoMudar,
  tipo = 'text',
  min,
  max,
  linhas,
  ajuda,
  placeholder,
  autoComplete,
  obrigatorio = false,
}: Props) {
  const id = useId()
  const idAjuda = `${id}-ajuda`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-tinta">
        {rotulo}
      </label>
      {ajuda && (
        <p id={idAjuda} className="text-sm text-tinta-media">
          {ajuda}
        </p>
      )}
      {linhas === undefined ? (
        <input
          id={id}
          type={tipo}
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          className={ESTILO}
          placeholder={placeholder}
          min={min}
          max={max}
          inputMode={tipo === 'number' ? 'numeric' : undefined}
          autoComplete={autoComplete}
          required={obrigatorio}
          aria-describedby={ajuda ? idAjuda : undefined}
        />
      ) : (
        <textarea
          id={id}
          rows={linhas}
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          className={ESTILO}
          placeholder={placeholder}
          required={obrigatorio}
          aria-describedby={ajuda ? idAjuda : undefined}
        />
      )}
    </div>
  )
}
