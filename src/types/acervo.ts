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
