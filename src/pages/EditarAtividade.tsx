import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Aviso } from "../components/ui/Aviso";
import { Titulo } from "../components/ui/Titulo";
import { Pagina } from "../components/ui/Pagina";
import { Botao } from "../components/ui/Botao";
import { BotaoLink } from "../components/ui/BotaoLink";
import { CampoMultiplo } from "../components/ui/CampoMultiplo";
import { CampoOpcao } from "../components/ui/CampoOpcao";
import { CampoTexto } from "../components/ui/CampoTexto";
import { Carregando } from "../components/ui/Carregando";
import { AssinaturaSemLink } from "../components/dominio/Assinatura";
import { Cabecalho } from "../components/dominio/Cabecalho";
import { GrupoEixo } from "../components/dominio/GrupoEixo";
import { DIMENSOES } from "../data/dimensoes";
import { EIXOS, type CampoDeOpcao, type CampoSimNao } from "../data/eixos";
import {
  CURSOS,
  ESCALA_INDUSTRIAL,
  ESCALA_PERGUNTA,
  LABORATORIOS,
} from "../data/opcoes";
import {
  contarRespostas,
  editarAtividade,
  obterAtividade,
} from "../services/atividades";
import { sair } from "../services/auth";
import type {
  Atividade,
  EscalaIndustrial,
  IndiceDimensao,
  NovaAtividade,
  RascunhoAtividade,
} from "../types/atividade";

const OPCOES_CURSO = CURSOS.map((c) => ({ valor: c, rotulo: c }));
const OPCOES_LABORATORIO = LABORATORIOS.map((l) => ({ valor: l, rotulo: l }));
const OPCOES_DIMENSAO = DIMENSOES.map((d) => ({
  valor: d.indice,
  rotulo: d.rotulo,
}));

/*
  Os campos que o formulário mexe, listados um a um. Poderia sair por
  desestruturação, descartando id, docente e código de acesso, mas aí uma coluna
  nova entraria no formulário sozinha, sem ninguém decidir. Assim, entra só o
  que está escrito aqui.
*/
function camposDoFormulario(a: Atividade): RascunhoAtividade {
  return {
    componente: a.componente,
    curso: a.curso,
    laboratorio: a.laboratorio,
    data: a.data,
    n_estudantes: a.n_estudantes,
    e1_pergunta: a.e1_pergunta,
    e1_garantido: a.e1_garantido,
    e2_recorte: a.e2_recorte,
    e3_configuracao: a.e3_configuracao,
    e3_supervisao: a.e3_supervisao,
    e4_atuacao: a.e4_atuacao,
    e4_roteiro: a.e4_roteiro,
    e4_material: a.e4_material,
    e4_grupos: a.e4_grupos,
    e5_desvio: a.e5_desvio,
    e5_tratamento: a.e5_tratamento,
    e5_discussao: a.e5_discussao,
    escala_industrial: a.escala_industrial,
    dimensoes: a.dimensoes,
    roteiro_resumo: a.roteiro_resumo,
  };
}

type Estado =
  | { fase: "carregando" }
  | { fase: "nao_encontrada" }
  | { fase: "pronta"; dados: RascunhoAtividade; selada: boolean };

/*
  Edição numa página só, e não nos quatro passos do registro. São tarefas
  diferentes: no registro o docente preenche do zero e os passos ajudam; aqui
  ele vem consertar uma coisa, e quer achá-la sem navegar.
*/
export function EditarAtividade() {
  const { id = "" } = useParams();
  const navegar = useNavigate();
  const [estado, setEstado] = useState<Estado>({ fase: "carregando" });
  const [salvando, setSalvando] = useState(false);
  const [recusa, setRecusa] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    void Promise.all([obterAtividade(id), contarRespostas(id)]).then(
      ([atividade, respostas]) => {
        if (!ativo) return;
        if (!atividade) return setEstado({ fase: "nao_encontrada" });

        setEstado({
          fase: "pronta",
          dados: camposDoFormulario(atividade),
          selada: respostas > 0,
        });
      },
    );

    return () => {
      ativo = false;
    };
  }, [id]);

  function definir<C extends keyof NovaAtividade>(
    campo: C,
    valor: RascunhoAtividade[C],
  ) {
    setRecusa(null);
    setEstado((atual) => {
      if (atual.fase !== "pronta") return atual;
      const dados = { ...atual.dados, [campo]: valor };
      if (campo === "e5_desvio" && valor !== true) dados.e5_tratamento = null;
      return { ...atual, dados };
    });
  }

  async function salvar() {
    if (estado.fase !== "pronta") return;

    setSalvando(true);
    const resultado = await editarAtividade(id, estado.dados as NovaAtividade);
    setSalvando(false);

    if (resultado.ok) return navegar(`/atividade/${id}`);
    if (resultado.selada) {
      return setRecusa(
        "A atividade já recebeu respostas, e a configuração pedagógica não pode mais mudar. Recarregue a página para ver o que ainda é editável.",
      );
    }
    setRecusa(
      resultado.problema?.mensagem ?? "Não foi possível salvar. Tente de novo.",
    );
  }

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <Pagina largura="formulario">
        <Titulo>Editar atividade</Titulo>

        {estado.fase === "carregando" && (
          <Carregando texto="Buscando a atividade" />
        )}

        {estado.fase === "nao_encontrada" && (
          <div className="mt-8">
            <Aviso tom="alerta" titulo="Atividade não encontrada">
              Ou ela não existe, ou foi registrada por outra pessoa.
            </Aviso>
          </div>
        )}

        {estado.fase === "pronta" && (
          <>
            {estado.selada && (
              <div className="mt-6">
                <Aviso titulo="A configuração está selada">
                  Esta atividade já recebeu respostas da turma. A identificação
                  e o resumo do roteiro continuam editáveis; os cinco eixos, a
                  escala e as dimensões não, porque é com eles que as respostas
                  serão comparadas.
                </Aviso>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-7 border-t border-traco pt-8">
              <CamposDeIdentificacao dados={estado.dados} definir={definir} />
              {!estado.selada && (
                <CamposSelados dados={estado.dados} definir={definir} />
              )}
            </div>

            {recusa && (
              <div className="mt-6">
                <Aviso tom="alerta">{recusa}</Aviso>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3 border-t border-traco pt-6">
              <Botao onClick={() => void salvar()} disabled={salvando}>
                {salvando ? "Salvando" : "Salvar alterações"}
              </Botao>
              <BotaoLink variante="secundario" para={`/atividade/${id}`}>
                Cancelar
              </BotaoLink>
            </div>
          </>
        )}

        <AssinaturaSemLink />
      </Pagina>
    </>
  );
}

type CamposProps = {
  dados: RascunhoAtividade;
  definir: <C extends keyof NovaAtividade>(
    campo: C,
    valor: RascunhoAtividade[C],
  ) => void;
};

/* O que continua editável depois que a turma responde. */
function CamposDeIdentificacao({ dados, definir }: CamposProps) {
  return (
    <>
      <CampoTexto
        rotulo="Componente curricular"
        valor={dados.componente ?? ""}
        aoMudar={(v) => definir("componente", v)}
      />
      <CampoOpcao
        rotulo="Curso"
        opcoes={OPCOES_CURSO}
        valor={dados.curso}
        aoMudar={(v) => definir("curso", v)}
      />
      <CampoOpcao
        rotulo="Laboratório"
        opcoes={OPCOES_LABORATORIO}
        valor={dados.laboratorio}
        aoMudar={(v) => definir("laboratorio", v)}
      />
      <CampoTexto
        rotulo="Data da atividade"
        tipo="date"
        valor={dados.data ?? ""}
        aoMudar={(v) => definir("data", v)}
      />
      <CampoTexto
        rotulo="Estudantes presentes"
        tipo="number"
        min={1}
        max={200}
        valor={dados.n_estudantes === null ? "" : String(dados.n_estudantes)}
        aoMudar={(v) => definir("n_estudantes", v === "" ? null : Number(v))}
      />
      <CampoTexto
        rotulo="Resumo do roteiro"
        ajuda="Opcional."
        linhas={4}
        valor={dados.roteiro_resumo ?? ""}
        aoMudar={(v) => definir("roteiro_resumo", v === "" ? null : v)}
      />
    </>
  );
}

/* A configuração pedagógica, que o banco sela na primeira resposta. Só aparece
   enquanto a atividade não recebeu nenhuma. */
function CamposSelados({ dados, definir }: CamposProps) {
  return (
    <>
      {EIXOS.map((eixo) => (
        <GrupoEixo
          key={eixo.numero}
          eixo={eixo}
          dados={dados}
          aoEscolherOpcao={(campo: CampoDeOpcao, valor: string) =>
            definir(campo, valor as RascunhoAtividade[CampoDeOpcao])
          }
          aoEscolherSimNao={(campo: CampoSimNao, valor: boolean) =>
            definir(campo, valor)
          }
        />
      ))}
      <CampoOpcao
        rotulo={ESCALA_PERGUNTA}
        opcoes={ESCALA_INDUSTRIAL}
        valor={dados.escala_industrial}
        aoMudar={(v) => definir("escala_industrial", v as EscalaIndustrial)}
      />
      <CampoMultiplo
        rotulo="Que dimensões formativas você pretendeu desenvolver?"
        ajuda="Marque quantas quiser, ou nenhuma."
        opcoes={OPCOES_DIMENSAO}
        valores={dados.dimensoes ?? []}
        aoMudar={(v) => definir("dimensoes", v as IndiceDimensao[])}
      />
    </>
  );
}
