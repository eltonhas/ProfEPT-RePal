import { useEffect, useState } from 'react'

type Props = {
  link: string
}

/*
  Mostra o link inteiro e copia com um toque. A confirmação é visual e some
  sozinha: o docente está de frente para a turma e não vai ler um aviso longo.
*/
export function CopiarLink({ link }: Props) {
  const [copiado, setCopiado] = useState(false)
  const [falhou, setFalhou] = useState(false)

  // A confirmação desaparece depois de alguns segundos. O timer é cancelado se
  // o componente sair antes disso.
  useEffect(() => {
    if (!copiado) return
    const relogio = setTimeout(() => setCopiado(false), 2500)
    return () => clearTimeout(relogio)
  }, [copiado])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link)
      setFalhou(false)
      setCopiado(true)
    } catch (erro) {
      console.error('[RePAL] falha ao copiar o link:', erro)
      setFalhou(true)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <code className="min-w-0 flex-1 overflow-x-auto rounded border border-traco bg-superficie px-3 py-2 text-sm whitespace-nowrap">
          {link}
        </code>
        <button
          type="button"
          onClick={() => void copiar()}
          className="min-h-11 shrink-0 rounded border border-traco bg-superficie px-4 text-sm font-medium text-tinta hover:border-tinta"
        >
          {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>

      {falhou && (
        <p className="text-sm text-alerta">
          O navegador não deixou copiar. Selecione o endereço acima e copie à mão.
        </p>
      )}

      {/* Anunciado a quem usa leitor de tela, já que "Copiado" no botão pode passar batido. */}
      <span aria-live="polite" className="sr-only">
        {copiado ? 'Link copiado' : ''}
      </span>
    </div>
  )
}
