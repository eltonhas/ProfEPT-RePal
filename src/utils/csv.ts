type Celula = string | number

/**
 * Monta o texto de um arquivo CSV.
 *
 * Separador ponto e vírgula, e não vírgula: é o que o Excel configurado em
 * português usa ao abrir um arquivo com duplo clique. Com vírgula, a planilha
 * chega com tudo numa coluna só.
 *
 * O LibreOffice abre a janela de importação e pede o separador, e não há como
 * evitar: a linha "sep=;" no topo, que resolveria, foi testada e ele a ignora,
 * deixando só uma linha solta no lugar. Escolhido o ponto e vírgula na janela,
 * as quarenta colunas entram certas — conferido.
 *
 * Quebra de linha CRLF, que é o que a especificação do formato pede e o que o
 * Excel mais antigo espera.
 */
export function montarCsv(cabecalho: string[], linhas: Celula[][]): string {
  return [cabecalho, ...linhas].map((linha) => linha.map(escapar).join(';')).join('\r\n')
}

function escapar(valor: Celula): string {
  const texto = String(valor)
  // Aspas duplas viram duas aspas; o campo inteiro vai entre aspas se tiver
  // separador, aspas ou quebra de linha.
  if (/[;"\r\n]/.test(texto)) return `"${texto.replace(/"/g, '""')}"`
  return texto
}

/**
 * Entrega o arquivo ao navegador.
 *
 * O BOM no começo é o que faz o Excel reconhecer UTF-8. Sem ele, "Análises
 * Físico-Químicas" chega como "AnÃ¡lises FÃ­sico-QuÃ­micas".
 */
export function baixarCsv(nome: string, conteudo: string): void {
  const arquivo = new Blob(['﻿' + conteudo], { type: 'text/csv;charset=utf-8' })
  const endereco = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = endereco
  link.download = nome
  link.click()
  URL.revokeObjectURL(endereco)
}
