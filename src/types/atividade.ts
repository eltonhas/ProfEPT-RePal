/*
  Uniões literais, e não `string`.
  Os valores são exatamente os que as restrições `check` de supabase/schema.sql
  aceitam: mudar um deles aqui sem mudar lá produz erro só em tempo de execução.
*/

export type QuemFormulou = 'docente' | 'estudantes'
export type ResultadoGarantido = 'sim' | 'nao' | 'em_parte'
export type RecorteDoTempo = 'processo' | 'horario' | 'caberia'
export type ConfiguracaoDoEspaco = 'permitiu' | 'adaptacao' | 'impediu'
export type AtuacaoDocente = 'bancadas' | 'ponto' | 'ambos'
export type OrigemDoRoteiro = 'docente' | 'conjunto' | 'sem'
export type PreparoDoMaterial = 'antes' | 'estudantes'
export type TratamentoDoDesvio = 'discutido' | 'refizemos' | 'registramos' | 'sem_tempo'
export type DiscussaoColetiva = 'sim' | 'em_parte' | 'nao'
export type EscalaIndustrial = 'explicitada' | 'nao_tratada' | 'nao_aplica'

/** Índice de uma das treze dimensões formativas. Ver data/dimensoes.ts. */
export type IndiceDimensao = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13

export type NovaAtividade = {
  componente: string
  curso: string
  laboratorio: string
  /** Data da atividade em ISO, no formato AAAA-MM-DD. */
  data: string
  n_estudantes: number

  e1_pergunta: QuemFormulou
  e1_garantido: ResultadoGarantido
  e2_recorte: RecorteDoTempo
  e3_configuracao: ConfiguracaoDoEspaco
  e3_supervisao: boolean
  e4_atuacao: AtuacaoDocente
  e4_roteiro: OrigemDoRoteiro
  e4_material: PreparoDoMaterial
  e4_grupos: boolean
  e5_desvio: boolean
  /** Obrigatório quando e5_desvio é verdadeiro, e nulo quando é falso. */
  e5_tratamento: TratamentoDoDesvio | null
  e5_discussao: DiscussaoColetiva

  escala_industrial: EscalaIndustrial
  dimensoes: IndiceDimensao[]
  roteiro_resumo: string | null
}

/**
 * A atividade enquanto está sendo preenchida: todo campo pode ainda estar
 * vazio. Existe para que o formulário não precise mentir sobre o que já foi
 * respondido — um campo não respondido é null, e não um valor escolhido por
 * padrão, que o docente aceitaria sem reparar e que falsearia o registro.
 */
export type RascunhoAtividade = {
  [Campo in keyof NovaAtividade]: NovaAtividade[Campo] | null
}

export type Atividade = NovaAtividade & {
  id: string
  docente_id: string
  codigo_acesso: string
  respostas_abertas: boolean
  criado_em: string
}

/** O que a lista do docente precisa, com o acumulado de respostas. T1. */
export type AtividadeListada = Atividade & {
  respostas_recebidas: number
}

/**
 * O que o estudante alcança pelo código, e só. Sem docente, sem eixos, sem
 * dimensões: se ele lesse o registro do docente antes de responder, a resposta
 * sairia enviesada e o confronto da tela T5 perderia sentido.
 */
export type AtividadePublica = {
  id: string
  componente: string
  laboratorio: string
  data: string
}
