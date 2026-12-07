/* Os cinco enunciados estão no PRD, requisito funcional 4. */

export type DecisaoDoProcedimento =
  | 'roteiro_pronto'
  | 'decidi_com_grupo'
  | 'turma_montou'
  | 'nao_sei'

export type DestinoDosResultados = 'comparamos' | 'entregamos' | 'aula_acabou' | 'nao_lembro'

export type ConversaNaPratica = 'residuo' | 'qualidade' | 'quem_trabalha' | 'custo'

export type TratamentoDoResultado =
  | 'entender'
  | 'repetimos'
  | 'valor_referencia'
  | 'nada_diferente'
  | 'nao_lembro'

export type NovaResposta = {
  atividade_id: string
  q1_decisao: DecisaoDoProcedimento
  q2_resultados: DestinoDosResultados
  /** Marcação múltipla. Vazia quando q3_nenhuma é verdadeira, e só nesse caso. */
  q3_conversa: ConversaNaPratica[]
  q3_nenhuma: boolean
  q4_desvio: TratamentoDoResultado
  q5_para_que: string | null
}

/** Contagem por opção. Opção que ninguém marcou não aparece. */
type Contagem<T extends string> = Partial<Record<T, number>>

/**
 * Abaixo de três respostas o banco devolve apenas o total, e nada mais.
 * Não é escolha de interface: é a regra 4 do PRD, aplicada na função
 * respostas_agregadas e não aqui.
 */
export type AguardandoRespostas = {
  liberado: false
  total: number
}

export type Agregado = {
  liberado: true
  total: number
  q1: Contagem<DecisaoDoProcedimento>
  q2: Contagem<DestinoDosResultados>
  q3: {
    marcadas: Contagem<ConversaNaPratica>
    nenhuma: number
  }
  q4: Contagem<TratamentoDoResultado>
  /** Em ordem aleatória, definida no banco, para não sugerir quem respondeu quando. */
  abertas: string[]
}

export type RetornoDoAgregado = Agregado | AguardandoRespostas
