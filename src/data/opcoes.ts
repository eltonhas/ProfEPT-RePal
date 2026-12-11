import type { EscalaIndustrial } from '../types/atividade'
import type {
  ConversaNaPratica,
  DecisaoDoProcedimento,
  DestinoDosResultados,
  TratamentoDoResultado,
} from '../types/resposta'

/* Nenhum rótulo de opção é escrito dentro de componente. Tudo vem daqui. */

/** Os dois cursos investigados na pesquisa, no Campus Glória. */
export const CURSOS: readonly string[] = [
  'Técnico em Alimentos Integrado ao Ensino Médio',
  'Tecnologia em Laticínios',
] as const

/** Os quatro laboratórios em funcionamento, conforme o capítulo 5 da dissertação. */
export const LABORATORIOS: readonly string[] = [
  'Microbiologia',
  'Processamento de Alimentos',
  'Análises Físico-Químicas',
  'Análise Sensorial',
] as const

/*
  O enunciado pergunta pela conversa, e não pela adaptação em si. A pesquisa
  mostrou que a adaptação de escala quase sempre existe; o que varia é se a
  turma ficou sabendo que o que fez ali acontece diferente na indústria. É isso
  que o registro precisa capturar.
*/
export const ESCALA_PERGUNTA =
  'A diferença entre o que foi feito aqui e a escala industrial foi conversada com a turma?'

export const ESCALA_INDUSTRIAL: readonly { valor: EscalaIndustrial; rotulo: string }[] = [
  { valor: 'explicitada', rotulo: 'Sim, conversamos sobre o que muda na indústria' },
  { valor: 'nao_tratada', rotulo: 'Não chegamos a conversar sobre isso' },
  {
    valor: 'nao_aplica',
    rotulo: 'Não se aplica: esta prática não corresponde a um processo industrial',
  },
] as const

/* --- As cinco perguntas aos estudantes. Enunciados finais: ver PRD, RF4. --- */

export const Q1_DECISAO: readonly { valor: DecisaoDoProcedimento; rotulo: string }[] = [
  { valor: 'roteiro_pronto', rotulo: 'Segui um roteiro pronto' },
  { valor: 'decidi_com_grupo', rotulo: 'Decidi algumas coisas junto com o grupo' },
  { valor: 'turma_montou', rotulo: 'A turma montou o procedimento' },
  { valor: 'nao_sei', rotulo: 'Não sei dizer' },
] as const

export const Q2_RESULTADOS: readonly { valor: DestinoDosResultados; rotulo: string }[] = [
  { valor: 'comparamos', rotulo: 'Comparamos com o esperado e discutimos' },
  { valor: 'entregamos', rotulo: 'Anotamos e entregamos o relatório' },
  { valor: 'aula_acabou', rotulo: 'A aula acabou antes disso' },
  { valor: 'nao_lembro', rotulo: 'Não lembro' },
] as const

export const Q3_CONVERSA: readonly { valor: ConversaNaPratica; rotulo: string }[] = [
  { valor: 'residuo', rotulo: 'Resíduo e desperdício' },
  { valor: 'qualidade', rotulo: 'Qualidade do produto e quem consome' },
  { valor: 'quem_trabalha', rotulo: 'Quem faz esse trabalho e em que condições' },
  { valor: 'custo', rotulo: 'Custo e preço' },
] as const

export const Q3_NENHUMA_ROTULO = 'Não apareceu nenhuma delas'

export const Q4_DESVIO: readonly { valor: TratamentoDoResultado; rotulo: string }[] = [
  { valor: 'entender', rotulo: 'Procuramos entender por que deu diferente' },
  { valor: 'repetimos', rotulo: 'Repetimos até chegar ao resultado previsto' },
  { valor: 'valor_referencia', rotulo: 'Registramos o valor de referência' },
  { valor: 'nada_diferente', rotulo: 'Não saiu nada diferente' },
  { valor: 'nao_lembro', rotulo: 'Não lembro' },
] as const

/**
 * Rótulos curtos das quatro perguntas fechadas da turma, para cabeçalho de
 * planilha, onde o enunciado inteiro não cabe. Não substituem o enunciado em
 * lugar nenhum da interface: o estudante lê sempre a pergunta completa.
 */
export const RESUMO_DAS_PERGUNTAS = {
  q1: 'Quem decidiu',
  q2: 'O que fizeram com os resultados',
  q3: 'Falaram sobre',
  q4: 'Se saiu diferente',
} as const

export const Q5_PERGUNTA =
  'Se você fosse explicar a alguém para que serviu esta prática, o que diria?'

/**
 * Texto de abertura do formulário do estudante. Não é aviso legal em letra
 * miúda: sem a garantia à vista, parte das respostas vem domesticada e o
 * confronto da tela T5 perde sentido. Ver PRD, requisito funcional 4.
 */
export const GARANTIA_DE_ANONIMATO =
  'Suas respostas são anônimas. O professor vê só o conjunto da turma, nunca uma ' +
  'resposta individual.'
