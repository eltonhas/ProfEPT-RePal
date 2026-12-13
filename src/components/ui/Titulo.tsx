import type { ReactNode } from 'react'

/*
  O título da tela.

  Existe porque a mesma combinação de tamanho, peso e espacejamento aparecia em
  onze lugares. Não é economia de digitação: é que, enquanto estava copiada,
  mudar o título do produto queria dizer achar as onze.
*/
export function Titulo({ children }: { children: ReactNode }) {
  return <h1 className="text-xl font-semibold tracking-tight">{children}</h1>
}
