/**
 * O semestre letivo em que a data está, em AAAA-MM-DD.
 *
 * O corte é no meio do ano: janeiro a julho, agosto a dezembro. É o calendário
 * do campus, e não o semestre civil, porque o primeiro semestre letivo costuma
 * se estender por julho.
 */
export function semestreDe(iso: string): { inicio: string; fim: string } {
  const ano = iso.slice(0, 4)
  const mes = Number(iso.slice(5, 7))
  return mes <= 7
    ? { inicio: `${ano}-01-01`, fim: `${ano}-07-31` }
    : { inicio: `${ano}-08-01`, fim: `${ano}-12-31` }
}
