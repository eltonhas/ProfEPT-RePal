import { HashRouter, Route, Routes } from 'react-router-dom'
import { SessaoProvider } from './components/dominio/Sessao'
import { Protegido } from './components/dominio/Protegido'
import { LimiteDeErro } from './components/dominio/LimiteDeErro'
import { Entrada } from './pages/Entrada'
import { NovaAtividade } from './pages/NovaAtividade'
import { LinkEstudantes } from './pages/LinkEstudantes'
import { FormularioEstudante } from './pages/FormularioEstudante'
import { RespostasAtividade } from './pages/RespostasAtividade'
import { EditarAtividade } from './pages/EditarAtividade'
import { RetornoPeriodo } from './pages/RetornoPeriodo'
import { Acervo } from './pages/Acervo'
import { DeOndeVemIsto } from './pages/DeOndeVemIsto'
import { NaoEncontrada } from './pages/NaoEncontrada'

// Hash routing é exigido pela hospedagem em GitHub Pages, que não reescreve
// rotas de aplicação de página única. Ver PRD, "Requisitos de Sistema".
export function App() {
  return (
    <SessaoProvider>
      <HashRouter>
        {/* Dentro do roteador, para que o caminho de volta exista. */}
        <LimiteDeErro>
          <Routes>
            {/* Públicas: a entrada traz o acesso do docente, e /r/:codigo é a do estudante. */}
            <Route path="/" element={<Entrada />} />
            <Route path="/r/:codigo" element={<FormularioEstudante />} />
            {/* Pública também: quem avalia se adota precisa ler antes de ter conta. */}
            <Route path="/de-onde-vem-isto" element={<DeOndeVemIsto />} />

            <Route path="/atividade/nova" element={<Protegido><NovaAtividade /></Protegido>} />
            <Route path="/atividade/:id/link" element={<Protegido><LinkEstudantes /></Protegido>} />
            <Route path="/atividade/:id/editar" element={<Protegido><EditarAtividade /></Protegido>} />
            <Route path="/atividade/:id" element={<Protegido><RespostasAtividade /></Protegido>} />
            <Route path="/periodo" element={<Protegido><RetornoPeriodo /></Protegido>} />
            <Route path="/acervo" element={<Protegido><Acervo /></Protegido>} />

            <Route path="*" element={<NaoEncontrada />} />
          </Routes>
        </LimiteDeErro>
      </HashRouter>
    </SessaoProvider>
  )
}
