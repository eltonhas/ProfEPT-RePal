import type {
  AtuacaoDocente,
  ConfiguracaoDoEspaco,
  DiscussaoColetiva,
  EscalaIndustrial,
  IndiceDimensao,
  OrigemDoRoteiro,
  PreparoDoMaterial,
  QuemFormulou,
  RecorteDoTempo,
  ResultadoGarantido,
} from './atividade'
import type { ConversaNaPratica, DestinoDosResultados } from './resposta'

/**
 * Uma atividade no acervo do campus. Não traz id nem docente: o acervo mostra
 * configurações pedagógicas, não autoria. Ver a regra no PRD e a função
 * acervo() em supabase/schema.sql, que é onde o recorte acontece.
 */
export type ItemAcervo = {
  componente: string
  curso: string
  laboratorio: string
  data: string
  e1_pergunta: QuemFormulou
  e1_garantido: ResultadoGarantido
  e2_recorte: RecorteDoTempo
  e3_configuracao: ConfiguracaoDoEspaco
  e4_atuacao: AtuacaoDocente
  e4_roteiro: OrigemDoRoteiro
  e4_material: PreparoDoMaterial
  e4_grupos: boolean
  e5_discussao: DiscussaoColetiva
  escala_industrial: EscalaIndustrial
  dimensoes: IndiceDimensao[]
  roteiro_resumo: string | null
}

export type FiltrosAcervo = {
  laboratorio: string | null
  componente: string | null
  dimensao: IndiceDimensao | null
}

/** Uma barra da distribuição de um campo no período. T6. */
export type FatiaDistribuicao = {
  valor: string
  rotulo: string
  quantidade: number
}

export type RetornoPeriodo = {
  inicio: string
  fim: string
  atividades: number
  respostas: number
  /** Distribuição das opções do docente, por campo de eixo. */
  eixos: Record<string, FatiaDistribuicao[]>
  dimensoes_marcadas: { indice: IndiceDimensao; rotulo: string; quantidade: number }[]
  /**
   * As que não foram marcadas nenhuma vez no período. Aparecem na lista sem
   * marca que as distinga das demais: ver a regra 5 do PRD.
   */
  dimensoes_nunca_marcadas: { indice: IndiceDimensao; rotulo: string }[]
  /** O que o docente registrou sobre a discussão, ao lado do que a turma relatou. */
  discussao_prevista: FatiaDistribuicao[]
  discussao_relatada: FatiaDistribuicao[]
  conversa_relatada: Record<ConversaNaPratica | 'nenhuma', number>
  destino_dos_resultados: Record<DestinoDosResultados, number>
  abertas: string[]
}
