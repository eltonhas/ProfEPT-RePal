import type { IndiceDimensao } from '../types/atividade'

export type Dimensao = {
  indice: IndiceDimensao
  rotulo: string
}

/**
 * As treze dimensões formativas que o docente marca no quarto passo do registro.
 *
 * As três últimas entram na lista porque o corpus da pesquisa praticamente não
 * as registra. Elas aparecem sem qualquer marca que as distinga das dez
 * primeiras, e o docente não é informado de que está marcando uma dimensão
 * ausente: isso induziria a resposta. É a regra 5 do PRD, e a ordem desta lista
 * é a ordem da tela — não reordenar para "agrupar por tema".
 */
export const DIMENSOES: readonly Dimensao[] = [
  { indice: 1, rotulo: 'Trabalho em equipe e divisão de tarefas' },
  { indice: 2, rotulo: 'Autonomia e decisão diante do imprevisto' },
  { indice: 3, rotulo: 'Senso crítico na leitura dos resultados' },
  { indice: 4, rotulo: 'Responsabilidade, ética e organização' },
  { indice: 5, rotulo: 'Normas de segurança e postura no ambiente' },
  { indice: 6, rotulo: 'Formulação de hipóteses pelos estudantes' },
  { indice: 7, rotulo: 'Comunicação dos resultados aos colegas' },
  { indice: 8, rotulo: 'Descarte de resíduos e uso consciente de insumos' },
  { indice: 9, rotulo: 'Qualidade do produto e saúde de quem consome' },
  { indice: 10, rotulo: 'Custos e viabilidade econômica da produção' },
  { indice: 11, rotulo: 'Saúde e segurança de quem realiza o trabalho' },
  { indice: 12, rotulo: 'Organização do trabalho na cadeia produtiva da região' },
  { indice: 13, rotulo: 'Condições de trabalho e direitos de quem trabalha na área' },
] as const

export function rotuloDaDimensao(indice: IndiceDimensao): string {
  return DIMENSOES.find((d) => d.indice === indice)?.rotulo ?? `Dimensão ${indice}`
}
