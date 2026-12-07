import { Link } from 'react-router-dom'
import type { AtividadeListada } from '../../types/atividade'
import { dataPorExtenso } from '../../utils/formato'
import { TaxaResposta } from './TaxaResposta'

/*
  Uma atividade na lista do docente, como linha de um livro de registro e não
  como cartão. Ver PRD, "Instruções Visuais" > "Identidade": o fio informa onde
  um registro termina e outro começa; o cartão apenas decora.

  A situação da coleta é texto, nunca etiqueta colorida: "encerrada" não é
  estado ruim, é só o fim do prazo.
*/
export function LinhaAtividade({ atividade }: { atividade: AtividadeListada }) {
  return (
    <li className="border-b border-traco">
      <Link
        to={`/atividade/${atividade.id}`}
        className="block py-5 transition-colors hover:bg-superficie"
      >
        <p className="text-base font-medium">{atividade.componente}</p>
        <p className="mt-1 text-sm text-tinta-media">{atividade.laboratorio}</p>
        <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-tinta-media">
          <span>{dataPorExtenso(atividade.data)}</span>
          <TaxaResposta
            recebidas={atividade.respostas_recebidas}
            presentes={atividade.n_estudantes}
          />
          <span>{atividade.respostas_abertas ? 'Coleta aberta' : 'Coleta encerrada'}</span>
        </p>
      </Link>
    </li>
  )
}
