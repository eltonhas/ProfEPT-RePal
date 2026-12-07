/**
 * Alfabeto de 32 caracteres, sem os ambíguos.
 *
 * Fora `0`/`O` e `1`/`I`, porque o código é ditado em voz alta pelo docente à
 * turma e digitado à mão em celular. Um par confundível custa uma resposta
 * perdida, e não há como o estudante descobrir que errou: ele vê "não
 * encontrado", igual a um código inexistente.
 *
 * O esquema do banco exige `^[A-Z2-9]{8}$`, que já exclui `0` e `1`. A exclusão
 * de `O` e `I` é decisão daqui, mais restritiva que a do banco.
 *
 * Com 32 caracteres e 8 posições são 2^40 combinações, pouco mais de um
 * trilhão. 32 divide 256, então o sorteio byte a byte é uniforme, sem o viés
 * que um resto de divisão introduziria.
 */
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const TAMANHO = 8

export function gerarCodigoDeAcesso(): string {
  const bytes = new Uint8Array(TAMANHO)
  crypto.getRandomValues(bytes)

  let codigo = ''
  for (const byte of bytes) {
    codigo += ALFABETO[byte % ALFABETO.length]
  }
  return codigo
}

/** Aceita o código digitado em minúsculas e com espaços sobrando. */
export function normalizarCodigo(digitado: string): string {
  return digitado.trim().toUpperCase()
}

export function codigoValido(codigo: string): boolean {
  if (codigo.length !== TAMANHO) return false
  return [...codigo].every((c) => ALFABETO.includes(c))
}
