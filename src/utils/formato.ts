/** A data de hoje em AAAA-MM-DD, no fuso de quem está usando. */
export function hojeEmISO(): string {
  const agora = new Date()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}`
}

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

/** "2026-12-01" vira "1 de dezembro de 2026". */
export function dataPorExtenso(iso: string): string {
  const [ano, mes, dia] = iso.split('-').map(Number)
  if (ano === undefined || mes === undefined || dia === undefined) return iso
  return `${dia} de ${MESES[mes - 1] ?? mes} de ${ano}`
}
