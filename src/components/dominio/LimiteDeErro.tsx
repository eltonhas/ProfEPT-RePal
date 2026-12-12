import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Aviso } from '../ui/Aviso'
import { Botao } from '../ui/Botao'
import { Marca } from './Marca'

type Props = { children: ReactNode }
type Estado = { quebrou: boolean }

/*
  A rede de proteção do aplicativo.

  Quando um componente lança uma exceção que ninguém trata, o React desmonta a
  árvore inteira e a página fica em branco — sem cabeçalho, sem mensagem, sem
  pista de onde olhar. Em desenvolvimento aparece a tela de erro do Vite; em
  produção, nada.

  É componente de classe porque só a classe tem os dois métodos que capturam
  exceção de renderização. Não existe equivalente com hooks, e esta é a única
  classe do projeto.

  O erro vai inteiro para o console, com o caminho de componentes, que é o que
  serve para diagnosticar. Na tela fica só a mensagem: pilha de chamadas na cara
  de quem usa não ajuda ninguém e assusta.
*/
export class LimiteDeErro extends Component<Props, Estado> {
  state: Estado = { quebrou: false }

  static getDerivedStateFromError(): Estado {
    return { quebrou: true }
  }

  componentDidCatch(erro: Error, info: ErrorInfo) {
    console.error('[RePAL] exceção não tratada:', erro, info.componentStack)
  }

  render() {
    if (!this.state.quebrou) return this.props.children

    return (
      <main className="mx-auto max-w-formulario px-6 py-16 sm:px-10">
        <Marca variante="simbolo" className="mb-8" />
        <h1 className="text-xl font-semibold tracking-tight">Alguma coisa quebrou aqui</h1>
        <p className="prosa mt-3 max-w-nota text-base text-tinta-media">
          O que já foi gravado continua gravado. Volte ao início e tente de novo.
        </p>
        <div className="mt-6">
          <Aviso tom="alerta" titulo="Falha do aplicativo">
            O detalhe do erro está no console do navegador. Se isto se repetir, vale anotar o
            que você estava fazendo na hora.
          </Aviso>
        </div>
        <div className="mt-6">
          {/*
            Botão, e não link, apesar da regra de que navegação é link: trocar só
            o endereço não recarrega a página, e sem recarregar este limite
            continuaria exibindo o erro. Aqui não se navega, recomeça-se.
          */}
          <Botao onClick={recomecar}>Voltar ao início</Botao>
        </div>
      </main>
    )
  }
}

function recomecar() {
  window.location.hash = '#/'
  window.location.reload()
}
