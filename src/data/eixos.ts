import type { NovaAtividade } from '../types/atividade'

/*
  Os nomes dos campos são escritos um a um, e passados por Extract<> sobre as
  chaves de NovaAtividade. Assim o arquivo continua legível à primeira leitura,
  e renomear uma coluna no tipo quebra este arquivo na compilação, em vez de
  só em tempo de execução.
*/
export type CampoDeOpcao = Extract<
  keyof NovaAtividade,
  | 'e1_pergunta'
  | 'e1_garantido'
  | 'e2_recorte'
  | 'e3_configuracao'
  | 'e4_atuacao'
  | 'e4_roteiro'
  | 'e4_material'
  | 'e5_tratamento'
  | 'e5_discussao'
>

export type CampoSimNao = Extract<keyof NovaAtividade, 'e3_supervisao' | 'e4_grupos' | 'e5_desvio'>

export type Opcao = {
  valor: string
  rotulo: string
}

export type CampoEixo =
  | {
      tipo: 'opcao'
      campo: CampoDeOpcao
      pergunta: string
      opcoes: readonly Opcao[]
      /** Só aparece, e só é obrigatório, quando houve resultado fora do esperado. */
      somenteComDesvio?: true
    }
  | {
      tipo: 'sim_nao'
      campo: CampoSimNao
      pergunta: string
      rotuloSim: string
      rotuloNao: string
    }

export type Eixo = {
  numero: 1 | 2 | 3 | 4 | 5
  titulo: string
  /**
   * Texto curto do que o eixo observa, atrás do ícone de ajuda. Descreve, não
   * prescreve: o docente não deve ler aqui qual é a resposta certa, porque não
   * há resposta certa. O título do grupo não traz explicação teórica.
   */
  ajuda: string
  campos: readonly CampoEixo[]
}

export const EIXOS: readonly Eixo[] = [
  {
    numero: 1,
    titulo: 'O objeto do conhecimento',
    ajuda:
      'Observa de onde veio a pergunta da atividade e se o resultado já estava definido antes de começar.',
    campos: [
      {
        tipo: 'opcao',
        campo: 'e1_pergunta',
        pergunta: 'Quem definiu o que a prática ia investigar ou verificar?',
        opcoes: [
          { valor: 'docente', rotulo: 'Eu' },
          { valor: 'estudantes', rotulo: 'Os estudantes' },
        ],
      },
      {
        tipo: 'opcao',
        campo: 'e1_garantido',
        pergunta: 'O resultado do processo estava garantido de antemão?',
        opcoes: [
          { valor: 'sim', rotulo: 'Sim' },
          { valor: 'nao', rotulo: 'Não' },
          { valor: 'em_parte', rotulo: 'Em parte' },
        ],
      },
    ],
  },
  {
    numero: 2,
    titulo: 'A temporalidade',
    ajuda:
      'Observa se o recorte do processo foi definido por ele mesmo ou pelo horário da aula.',
    campos: [
      {
        tipo: 'opcao',
        campo: 'e2_recorte',
        pergunta: 'O que definiu até onde o processo foi feito no tempo da aula?',
        opcoes: [
          { valor: 'processo', rotulo: 'O próprio processo' },
          { valor: 'horario', rotulo: 'O horário: ajustei o recorte para caber' },
          { valor: 'caberia', rotulo: 'Nada: o processo já cabia no tempo' },
        ],
      },
    ],
  },
  {
    numero: 3,
    titulo: 'A organização do espaço',
    ajuda:
      'Observa se o espaço comportou o processo previsto e se deu para circular e acompanhar as bancadas.',
    campos: [
      {
        tipo: 'opcao',
        campo: 'e3_configuracao',
        pergunta: 'A configuração física do laboratório permitiu o processo previsto?',
        opcoes: [
          { valor: 'permitiu', rotulo: 'Permitiu' },
          { valor: 'adaptacao', rotulo: 'Exigiu adaptação' },
          { valor: 'impediu', rotulo: 'Impediu parte do processo' },
        ],
      },
      {
        tipo: 'sim_nao',
        campo: 'e3_supervisao',
        pergunta: 'Foi possível circular e acompanhar as bancadas?',
        rotuloSim: 'Sim',
        rotuloNao: 'Não',
      },
    ],
  },
  {
    numero: 4,
    titulo: 'A posição dos sujeitos',
    ajuda:
      'Observa como o trabalho se distribuiu: quem conduziu, de onde, e quem preparou o quê.',
    campos: [
      {
        tipo: 'opcao',
        campo: 'e4_atuacao',
        pergunta: 'Como você atuou durante a atividade?',
        opcoes: [
          { valor: 'bancadas', rotulo: 'Acompanhando as bancadas, de perto' },
          { valor: 'ponto', rotulo: 'De um ponto fixo, conduzindo toda a turma' },
          { valor: 'ambos', rotulo: 'Alternei entre os dois' },
        ],
      },
      {
        tipo: 'opcao',
        campo: 'e4_roteiro',
        pergunta: 'Houve roteiro?',
        opcoes: [
          { valor: 'docente', rotulo: 'Elaborado por mim' },
          { valor: 'conjunto', rotulo: 'Construído com os estudantes' },
          { valor: 'sem', rotulo: 'Sem roteiro' },
        ],
      },
      {
        tipo: 'opcao',
        campo: 'e4_material',
        pergunta: 'Quem preparou o material?',
        opcoes: [
          { valor: 'antes', rotulo: 'Eu ou o técnico, antes da aula' },
          { valor: 'estudantes', rotulo: 'Os estudantes, na aula' },
        ],
      },
      {
        tipo: 'sim_nao',
        campo: 'e4_grupos',
        pergunta: 'Os estudantes trabalharam em grupos?',
        rotuloSim: 'Sim',
        rotuloNao: 'Não',
      },
    ],
  },
  {
    numero: 5,
    titulo: 'O critério de validação',
    ajuda:
      'Observa o que aconteceu com o resultado, principalmente quando ele saiu diferente do previsto.',
    campos: [
      {
        tipo: 'sim_nao',
        campo: 'e5_desvio',
        pergunta: 'Houve resultado fora do esperado?',
        rotuloSim: 'Sim',
        rotuloNao: 'Não',
      },
      {
        tipo: 'opcao',
        campo: 'e5_tratamento',
        pergunta: 'Como ele foi tratado?',
        somenteComDesvio: true,
        opcoes: [
          { valor: 'discutido', rotulo: 'Discutido como informação' },
          { valor: 'refizemos', rotulo: 'Refizemos até obter o esperado' },
          // "Registramos o valor de referência", e não "o resultado esperado",
          // pela mesma razão que vale para a pergunta 4 da turma: a opção mais
          // reveladora é justamente a que ninguém marca se parecer confissão.
          // As duas também aparecem lado a lado na tela de confronto, e com
          // redações diferentes a divergência seria artefato da escrita.
          { valor: 'registramos', rotulo: 'Registramos o valor de referência' },
          { valor: 'sem_tempo', rotulo: 'Não houve tempo de tratar' },
        ],
      },
      {
        tipo: 'opcao',
        campo: 'e5_discussao',
        pergunta: 'Houve discussão coletiva dos resultados?',
        opcoes: [
          { valor: 'sim', rotulo: 'Sim' },
          { valor: 'em_parte', rotulo: 'Em parte' },
          { valor: 'nao', rotulo: 'Não' },
        ],
      },
    ],
  },
] as const

/**
 * O rótulo que o docente viu na tela quando escolheu aquele valor. A tela de
 * confronto precisa mostrar a escolha com as mesmas palavras do formulário: se
 * mostrasse outra formulação, o docente leria como se tivesse respondido
 * outra coisa.
 */
export function rotuloDoEixo(campo: CampoDeOpcao, valor: string | null): string {
  if (valor === null) return '—'
  for (const eixo of EIXOS) {
    for (const c of eixo.campos) {
      if (c.tipo === 'opcao' && c.campo === campo) {
        return c.opcoes.find((o) => o.valor === valor)?.rotulo ?? valor
      }
    }
  }
  return valor
}
