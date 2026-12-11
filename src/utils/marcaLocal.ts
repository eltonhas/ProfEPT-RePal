/*
  Marca, no próprio aparelho, que aquela atividade já foi respondida.

  É dissuasória, e não impeditiva: serve para o estudante que recarrega a página
  sem querer não responder duas vezes, e não para impedir quem quiser responder
  de novo. Impedir de verdade exigiria identificar o aparelho ou a pessoa, que é
  exatamente o que o produto não faz.

  Guarda apenas o id da atividade. Nada sobre quem respondeu, nada sobre o que
  foi respondido.
*/
const PREFIXO = 'repal:respondida:'

export function jaRespondeu(atividadeId: string): boolean {
  try {
    return localStorage.getItem(PREFIXO + atividadeId) !== null
  } catch {
    // Navegador em modo restrito, ou armazenamento desativado. Sem a marca o
    // estudante só perde o aviso de repetição; o formulário segue funcionando.
    return false
  }
}

export function marcarComoRespondida(atividadeId: string): void {
  try {
    localStorage.setItem(PREFIXO + atividadeId, new Date().toISOString())
  } catch {
    // Mesmo caso: não poder marcar não impede nada.
  }
}
