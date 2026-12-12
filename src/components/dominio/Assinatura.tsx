import { Link } from 'react-router-dom'

/*
  As duas linhas institucionais, e as duas assinaturas que as usam.

  São duas porque o link para "De onde vem isto" não pode aparecer em qualquer
  tela. Ver PRD, "Regra: nenhuma teoria no caminho do registro".

  - Assinatura: com o link. Nas telas em que o docente lê o que já registrou —
    a lista, o confronto, o retorno do período, o acervo — e na tela de acesso.
  - AssinaturaSemLink: no caminho do registro (T2 e a edição), no link da turma
    e na tela do estudante. Quem está preenchendo o formulário não encontra ali
    um texto que explique o que cada eixo observa; quem está respondendo, menos
    ainda, porque saberia com o que a sua resposta vai ser confrontada.

  A escolha é por componente, e não por um parâmetro com padrão: um parâmetro
  faria a tela nova nascer com o link, que é o lado errado para errar.
*/
export const TEXTO_INSTITUCIONAL = [
  'Instituto Federal de Sergipe, Campus Nossa Senhora da Glória',
  'Produto educacional do Mestrado Profissional em Educação Profissional e Tecnológica',
] as const

const MOLDURA = 'mt-16 border-l-2 border-margem pl-3 text-xs text-tinta-media'

/**
 * Assinatura com o link para "De onde vem isto".
 *
 * É daqui, e só daqui, que se chega à seção. Fora da navegação do topo de
 * propósito: quem quer entender desce até o rodapé; quem quer registrar não
 * tropeça nela.
 */
export function Assinatura() {
  return (
    <footer className={MOLDURA}>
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

/** A mesma assinatura, sem link nenhum, para o caminho do registro e para a turma. */
export function AssinaturaSemLink() {
  return (
    <footer className={MOLDURA}>
      {TEXTO_INSTITUCIONAL.map((linha) => (
        <p key={linha}>{linha}</p>
      ))}
    </footer>
  )
}
