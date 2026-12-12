import { Link } from 'react-router-dom'

/*
  As duas linhas institucionais, exportadas à parte.

  A tela do estudante (T4) mostra o mesmo texto e NÃO usa este componente: ela
  não tem navegação nenhuma, e quando a seção "De onde vem isto" existir, o link
  entra aqui e não pode aparecer lá. Ver PRD, instruções visuais da T8.
*/
export const TEXTO_INSTITUCIONAL = [
  'Instituto Federal de Sergipe, Campus Nossa Senhora da Glória',
  'Produto educacional do Mestrado Profissional em Educação Profissional e Tecnológica',
] as const

/**
 * Assinatura institucional. Repete o gesto da marca: a régua de margem.
 *
 * É daqui, e só daqui, que se chega à seção "De onde vem isto". Fora da
 * navegação do topo de propósito: quem quer entender desce até o rodapé; quem
 * quer registrar não tropeça nela.
 */
export function Assinatura() {
  return (
    <footer className="mt-16 border-l-2 border-margem pl-3 text-xs text-tinta-media">
      {TEXTO_INSTITUCIONAL.map((linha) => (
        <p key={linha}>{linha}</p>
      ))}
      <p className="mt-1.5">
        <Link to="/de-onde-vem-isto" className="underline underline-offset-4 hover:text-tinta">
          De onde vem isto
        </Link>
      </p>
    </footer>
  )
}
