type Props = {
  /** 'simbolo' mostra só a régua de margem; 'completa' acrescenta o nome. */
  variante?: 'completa' | 'simbolo'
  /** 'grande' é para a tela de acesso, onde o produto se apresenta. */
  tamanho?: 'normal' | 'grande'
  className?: string
}

const TAMANHOS = {
  normal: { simbolo: 'size-6', nome: 'text-lg', espaco: 'gap-2.5' },
  grande: { simbolo: 'size-11', nome: 'text-3xl', espaco: 'gap-4' },
}

/**
 * A marca é uma régua de margem com três traços de registro ao lado.
 *
 * A régua é o único lugar da aplicação onde entra o verde dos Institutos
 * Federais: ela dá o parentesco institucional sem colorir nada que o docente
 * ou a turma tenham registrado. O mesmo gesto se repete na assinatura do rodapé.
 */
export function Marca({ variante = 'completa', tamanho = 'normal', className = '' }: Props) {
  const medida = TAMANHOS[tamanho]

  return (
    <span className={`inline-flex items-center ${medida.espaco} ${className}`}>
      <svg
        viewBox="0 0 24 24"
        className={`${medida.simbolo} shrink-0`}
        role="img"
        aria-label="RePAL"
        fill="none"
        strokeLinecap="round"
      >
        <path d="M4 3.5V20.5" stroke="var(--color-margem)" strokeWidth="2.6" />
        <path d="M10 7.5H20" stroke="currentColor" strokeWidth="2.2" />
        <path d="M10 12H20" stroke="currentColor" strokeWidth="2.2" />
        <path d="M10 16.5H16.25" stroke="currentColor" strokeWidth="2.2" />
      </svg>
      {variante === 'completa' && (
        <span className={`${medida.nome} font-semibold tracking-tight`}>RePAL</span>
      )}
    </span>
  )
}
