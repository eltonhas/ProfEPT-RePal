import type { IndiceDimensao } from './atividade'

/**
 * Para cada campo de configuração pedagógica, quantas atividades do período
 * ficaram em cada valor. As chaves vêm do banco com o nome do campo e o valor
 * cru (`e4_atuacao` → `{ bancadas: 3, ponto: 1 }`); quem exibe resolve os
 * rótulos pela lista EIXOS, que é a única fonte dos textos.
 */
export type DistribuicaoEixos = Record<string, Record<string, number>>

/**
 * O retorno de um período.
 *
 * Os dois conjuntos aqui não têm o mesmo denominador, e a diferença é
 * deliberada. O que vem do registro do docente — `eixos`, `dimensoes` e
 * `dimensoes_ausentes` — considera todas as atividades do período. O que vem da
 * turma — `discussao` e `abertas` — considera apenas as atividades com três
 * respostas ou mais, por isso `discussao.base` traz quantas foram.
 *
 * Sem essa separação a regra das três respostas cairia pela porta de trás:
 * bastaria subtrair o que as telas de atividade já mostram para isolar o resto,
 * e com uma única atividade abaixo do limite esse resto é a resposta que a regra
 * esconde.
 */
export type RetornoPeriodo = {
  inicio: string
  fim: string
  total_atividades: number
  atividades_na_base: number
  atividades_aguardando: number
  eixos: DistribuicaoEixos
  dimensoes: Record<string, number>
  dimensoes_ausentes: IndiceDimensao[]
  discussao: {
    base: number
    previstas: number
    relatadas: number
  }
  abertas: string[]
}
