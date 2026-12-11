import { EIXOS } from '../data/eixos'
import { ESCALA_INDUSTRIAL, ESCALA_PERGUNTA } from '../data/opcoes'

type Opcao = { valor: string; rotulo: string }

/**
 * Os treze campos de configuração pedagógica, na ordem dos eixos, cada um com o
 * enunciado do formulário de registro e as suas opções.
 *
 * Nada aqui é escrito à mão: enunciados e rótulos vêm de EIXOS e de opcoes.ts.
 * Reescrevê-los faria a planilha e o acervo dizerem uma coisa e a tela de
 * registro outra, e ninguém perceberia até alguém comparar as duas.
 */
export const CAMPOS_DE_CONFIGURACAO: readonly {
  campo: string
  pergunta: string
  opcoes: readonly Opcao[]
}[] = [
  ...EIXOS.flatMap((eixo) =>
    eixo.campos.map((campo) => ({
      campo: campo.campo as string,
      pergunta: campo.pergunta,
      opcoes:
        campo.tipo === 'opcao'
          ? (campo.opcoes as readonly Opcao[])
          : [
              { valor: 'true', rotulo: campo.rotuloSim },
              { valor: 'false', rotulo: campo.rotuloNao },
            ],
    })),
  ),
  { campo: 'escala_industrial', pergunta: ESCALA_PERGUNTA, opcoes: ESCALA_INDUSTRIAL },
]

/** O texto que o docente viu ao escolher. Vazio quando o campo não foi preenchido. */
export function rotuloDaOpcao(
  opcoes: readonly Opcao[],
  valor: string | boolean | null | undefined,
): string {
  if (valor === null || valor === undefined) return ''
  return opcoes.find((o) => o.valor === String(valor))?.rotulo ?? String(valor)
}

/**
 * A configuração de uma atividade em pares pergunta/resposta, só com os campos
 * que a fonte traz. O acervo recebe dez dos treze — a função `acervo` no banco
 * deixa de fora a supervisão, o desvio e o seu tratamento.
 */
export function configuracaoLegivel(
  fonte: Record<string, unknown>,
): { pergunta: string; resposta: string }[] {
  return CAMPOS_DE_CONFIGURACAO.filter((c) => c.campo in fonte).map((c) => ({
    pergunta: c.pergunta,
    resposta: rotuloDaOpcao(c.opcoes, fonte[c.campo] as string | boolean | null),
  }))
}
