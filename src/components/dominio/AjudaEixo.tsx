/*
  O texto curto do que o eixo observa, atrás de um botão de ajuda.

  É um <details>, e não um popover com estado: abre por clique e por teclado,
  fecha sozinho ao imprimir, e não precisa de JavaScript. O título do grupo não
  traz explicação teórica, conforme o PRD — ela mora aqui, e só aparece a quem
  procurar.
*/
export function AjudaEixo({ texto }: { texto: string }) {
  return (
    <details className="group">
      <summary className="inline-flex min-h-6 cursor-pointer list-none items-center gap-1.5 text-sm text-tinta-media hover:text-tinta">
        <span
          aria-hidden="true"
          className="grid size-5 place-items-center rounded-full border border-traco text-xs"
        >
          ?
        </span>
        <span className="group-open:hidden">O que este eixo observa</span>
        <span className="hidden group-open:inline">Fechar</span>
      </summary>
      <p className="prosa mt-2 border-l-2 border-traco pl-3 text-sm text-tinta-media">{texto}</p>
    </details>
  )
}
