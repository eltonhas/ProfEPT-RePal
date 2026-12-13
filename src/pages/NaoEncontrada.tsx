import { Link } from 'react-router-dom'
import { Pagina } from '../components/ui/Pagina'
import { Titulo } from '../components/ui/Titulo'

/* Rota que não existe. Vale tanto para quem errou o endereço quanto para quem
   guardou um link de uma tela que mudou de lugar. */
export function NaoEncontrada() {
  return (
    <Pagina largura="formulario">
      <Titulo>Página não encontrada</Titulo>
      <p className="mt-2 max-w-nota text-base text-tinta-media">
        O endereço acessado não corresponde a nenhuma tela do RePAL.
      </p>
      <Link to="/" className="mt-6 inline-block text-base underline underline-offset-4">
        Voltar ao início
      </Link>
    </Pagina>
  )
}
