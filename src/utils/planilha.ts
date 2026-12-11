import { DIMENSOES } from '../data/dimensoes'
import {
  Q1_DECISAO,
  Q2_RESULTADOS,
  Q3_CONVERSA,
  Q3_NENHUMA_ROTULO,
  Q4_DESVIO,
  RESUMO_DAS_PERGUNTAS,
} from '../data/opcoes'
import type { LinhaExportacao } from '../types/exportacao'
import { CAMPOS_DE_CONFIGURACAO, rotuloDaOpcao } from './rotulos'

type Celula = string | number

/*
  As colunas da planilha.

  Os cabeçalhos das perguntas ao docente e os valores das respostas vêm de
  CAMPOS_DE_CONFIGURACAO, que é o mesmo material usado pelo acervo e, na origem,
  pelo formulário de registro.
*/

/** As dezoito colunas de contagem das respostas da turma. */
const CONTAGENS = [
  ...Q1_DECISAO.map((o) => ({ chave: 'q1' as const, valor: o.valor as string, rotulo: o.rotulo })),
  ...Q2_RESULTADOS.map((o) => ({ chave: 'q2' as const, valor: o.valor as string, rotulo: o.rotulo })),
  ...Q3_CONVERSA.map((o) => ({ chave: 'q3' as const, valor: o.valor as string, rotulo: o.rotulo })),
  { chave: 'q3' as const, valor: 'nenhuma', rotulo: Q3_NENHUMA_ROTULO },
  ...Q4_DESVIO.map((o) => ({ chave: 'q4' as const, valor: o.valor as string, rotulo: o.rotulo })),
]

export function cabecalhoDaPlanilha(): string[] {
  return [
    'Data',
    'Componente curricular',
    'Curso',
    'Laboratório',
    'Estudantes presentes',
    ...CAMPOS_DE_CONFIGURACAO.map((c) => c.pergunta),
    'Dimensões formativas marcadas',
    'Resumo do roteiro',
    'Coleta',
    'Respostas recebidas',
    ...CONTAGENS.map((c) => `${RESUMO_DAS_PERGUNTAS[c.chave]}: ${c.rotulo}`),
  ]
}

export function linhaDaPlanilha(linha: LinhaExportacao): Celula[] {
  return [
    linha.data,
    linha.componente,
    linha.curso,
    linha.laboratorio,
    linha.n_estudantes,
    ...CAMPOS_DE_CONFIGURACAO.map((c) => rotuloDaOpcao(c.opcoes, linha.config[c.campo])),
    linha.dimensoes
      .map((i) => DIMENSOES.find((d) => d.indice === i)?.rotulo ?? String(i))
      .join(' | '),
    linha.roteiro_resumo,
    linha.coleta_aberta ? 'aberta' : 'encerrada',
    linha.respostas,
    // Abaixo de três respostas as colunas da turma ficam vazias, e não em zero:
    // zero diria que ninguém marcou aquela opção, quando o que houve foi que as
    // respostas não foram liberadas.
    ...CONTAGENS.map((c) => (linha.liberado ? contagem(linha, c.chave, c.valor) : '')),
  ]
}

function contagem(linha: LinhaExportacao, chave: 'q1' | 'q2' | 'q3' | 'q4', valor: string): number {
  if (chave === 'q3') {
    if (!linha.q3) return 0
    return valor === 'nenhuma' ? linha.q3.nenhuma : (linha.q3.marcadas[valor] ?? 0)
  }
  return linha[chave]?.[valor] ?? 0
}

/** "repal-2026-08-01-a-2026-12-31.csv" */
export function nomeDoArquivo(inicio: string, fim: string): string {
  return `repal-${inicio}-a-${fim}.csv`
}
