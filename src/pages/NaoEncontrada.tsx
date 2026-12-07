import { Link } from 'react-router-dom'

export function NaoEncontrada() {
  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Página não encontrada</h1>
      <p className="mt-2 text-sm text-slate-500">
        O endereço acessado não corresponde a nenhuma tela do RePAL.
      </p>
      <Link to="/" className="mt-4 inline-block text-sm underline">
        Voltar ao início
      </Link>
    </main>
  )
}
