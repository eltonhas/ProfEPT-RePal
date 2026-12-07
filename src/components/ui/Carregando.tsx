export function Carregando({ texto = 'Carregando' }: { texto?: string }) {
  return (
    <div className="flex items-center gap-3 p-10 text-sm text-tinta-media" role="status">
      <span
        className="size-4 animate-spin rounded-full border-2 border-traco border-t-tinta-media"
        aria-hidden="true"
      />
      <span>{texto}</span>
    </div>
  )
}
