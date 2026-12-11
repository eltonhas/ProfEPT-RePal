import type { IndiceDimensao } from './atividade'

/**
 * Uma atividade do período, como o banco a entrega para a planilha.
 *
 * Abaixo de três respostas, `liberado` é falso e `q1` a `q4` vêm nulos: a
 * atividade aparece, porque é registro do próprio docente, mas sem nenhuma
 * contagem de resposta. O que a função não devolve, de propósito: identificador
 * do docente, identificador e código de acesso da atividade, e o texto das
 * respostas abertas.
 */
export type LinhaExportacao = {
  data: string
  componente: string
  curso: string
  laboratorio: string
  n_estudantes: number
  roteiro_resumo: string
  dimensoes: IndiceDimensao[]
  config: Record<string, string | boolean | null>
  coleta_aberta: boolean
  respostas: number
  liberado: boolean
  q1: Record<string, number> | null
  q2: Record<string, number> | null
  q3: { marcadas: Record<string, number>; nenhuma: number } | null
  q4: Record<string, number> | null
}
