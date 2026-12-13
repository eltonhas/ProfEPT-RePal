# RePAL — Registro Pedagógico de Atividades Laboratoriais

Aplicação web em que o docente registra a configuração pedagógica de cada atividade
laboratorial, os estudantes respondem cinco perguntas sobre a mesma atividade, e o acúmulo
é devolvido ao docente ao fim do período e guardado como acervo do campus. Ver
[prd.md](prd.md) para os requisitos completos e [tasks.md](tasks.md) para a divisão em
tarefas.

É o produto educacional de uma dissertação do ProfEPT. Cada requisito deriva de um achado
da pesquisa, e a correspondência está em PRD § "Origem dos requisitos na pesquisa". Antes de
alterar comportamento, consulte essa seção: o que parece detalhe de interface costuma ser
decisão de pesquisa.

## Stack

- **Build tool:** Vite
- **Linguagem:** TypeScript, com tipagem explícita nas funções de `services/`
- **UI:** React, sem biblioteca de componentes
- **Estilos:** Tailwind CSS
- **Rotas:** React Router em modo **hash** (`createHashRouter`) — obrigatório, porque o
  GitHub Pages não reescreve rotas de SPA e o link do estudante precisa de rota com parâmetro
- **Backend:** Supabase (autenticação por link mágico, PostgreSQL, Row Level Security)
- **Gráficos:** sem biblioteca. As distribuições do retorno do período são barras em `div`
  com CSS, porque são de cinco a sete opções e uma dependência de 100 KB não se justifica
- **QR Code:** `qrcode` (geração de data URL), única dependência visual externa
- **Hospedagem:** GitHub Pages, publicada por GitHub Actions
- **PWA:** `vite-plugin-pwa`, apenas na última fase

## Regras que não podem ser violadas

Seis regras de produto, não de estilo. Alterar qualquer uma descaracteriza o instrumento e
contraria achado da pesquisa que o originou.

1. **Nenhuma nota, índice, pontuação, semáforo ou escala em qualquer tela.** Um instrumento
   que medisse a adequação do docente a um referencial produziria uma ordenação que os dados
   da pesquisa não sustentam (PRD § "Origem dos requisitos", linha da ausência de escala).
2. **A comparação entre o registro do docente e o dos estudantes é visível apenas ao docente
   daquela atividade.** Nunca à coordenação, nunca a outro docente, nunca em painel agregado.
3. **Nenhum dado de identificação de estudante é coletado em momento algum.** Sem nome, sem
   matrícula, sem e-mail, sem IP, sem identificador de dispositivo. A tabela `respostas` não
   deve ganhar nenhum campo desse tipo.
4. **Nenhuma agregação é exibida com menos de três respostas.** A regra é aplicada na função
   do banco, não na interface, porque regra de privacidade que vive no front-end é sugestão.
5. **As dimensões 11, 12 e 13 aparecem na lista sem marca que as distinga das demais.** Elas
   entram porque o corpus da pesquisa as silencia, e informar isso ao docente induziria a
   resposta.
6. **Nenhuma tela do fluxo de registro explica o que seria uma boa prática.** Vale para a T2
   inteira, para a T4 e para os rodapés dessas telas, que por isso usam `AssinaturaSemLink`.
   O docente que descobre qual é a resposta aprovada desliza para ela no registro seguinte, e
   o instrumento passa a medir a si mesmo. A ajuda dos eixos é a única exceção, e é exceção
   por ser descritiva: diz o que o eixo observa, não o que seria bom observar. Ver PRD,
   § "De onde vem isto".

## Fases de desenvolvimento

1. **Fundação**
   - Projeto Vite + React + TypeScript + Tailwind
   - Projeto no Supabase, esquema de `supabase/schema.sql` aplicado, políticas testadas
   - Autenticação por link mágico e rota protegida

2. **Registro da atividade**
   - Listas de opções e de dimensões em `data/`
   - Formulário em quatro passos
   - Gravação e listagem das atividades do docente

3. **Formulário do estudante**
   - Geração de código, link e QR
   - Rota pública `#/r/:codigo`
   - Envio da resposta e marca no `localStorage`

4. **Respostas e confronto**
   - Agregação com a regra do mínimo de três
   - Tela de comparação lado a lado
   - Encerramento da coleta

5. **Retorno do período e exportação**
   - Distribuições por eixo em barras de CSS
   - Dimensões nunca marcadas
   - Exportação CSV com acentuação correta

6. **Acervo e publicação**
   - Consulta com filtros, sem nome de docente
   - GitHub Actions e GitHub Pages
   - PWA e documentação do apêndice

## Estrutura de pastas

```
repal/
├── README.md                    # Apresentação, instalação, execução e publicação
├── prd.md                       # Requisitos do produto
├── tasks.md                     # Divisão em tarefas
├── CLAUDE.md                    # Este arquivo
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── .env.local                   # VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (não versionar)
├── .env.example                 # Modelo do .env.local, versionado
├── supabase/
│   └── schema.sql               # Tabelas, políticas e funções
├── public/
└── src/
    ├── main.tsx                 # Bootstrap e router
    ├── index.css                # Diretivas do Tailwind
    ├── lib/
    │   └── supabase.ts          # Cliente único do Supabase
    ├── types/
    │   ├── atividade.ts         # Atividade, NovaAtividade, AtividadePublica
    │   ├── resposta.ts          # NovaResposta, Agregado, AguardandoRespostas
    │   ├── acervo.ts            # ItemAcervo, FiltrosAcervo
    │   ├── periodo.ts           # RetornoPeriodo, DistribuicaoEixos
    │   └── exportacao.ts        # LinhaExportacao
    ├── data/
    │   ├── dimensoes.ts         # As treze dimensões formativas
    │   ├── eixos.ts             # Campos, opções e textos de ajuda dos cinco eixos
    │   ├── opcoes.ts            # Cursos, laboratórios, rótulos das opções
    │   └── deOndeVemIsto.ts     # O texto da seção explicativa, tela T8
    ├── services/
    │   ├── auth.ts
    │   ├── atividades.ts
    │   ├── respostas.ts
    │   ├── acervo.ts
    │   ├── periodo.ts
    │   └── exportacao.ts        # Uma linha por atividade, para a planilha
    ├── utils/
    │   ├── codigo.ts            # Geração do código de oito caracteres
    │   ├── validacao.ts         # Verificação pura da atividade, antes de gravar
    │   ├── formato.ts           # Data de hoje, data por extenso
    │   ├── marcaLocal.ts        # Marca, no aparelho, que já respondeu
    │   ├── periodo.ts           # O semestre letivo em que uma data cai
    │   ├── rotulos.ts           # Enunciados e rótulos, compartilhados
    │   ├── planilha.ts          # As colunas da exportação
    │   └── csv.ts               # Texto do CSV, com BOM para o Excel
    ├── components/
    │   ├── ui/                  # Primitivos, sem conhecimento do domínio
    │   │   ├── Pagina.tsx            # Largura, centragem e respiros da tela
    │   │   ├── Titulo.tsx            # O h1 de cada tela
    │   │   ├── Botao.tsx
    │   │   ├── BotaoLink.tsx          # Tem cara de botão e é um link de verdade
    │   │   ├── Aviso.tsx              # Bloco de mensagem: título e texto
    │   │   ├── Carregando.tsx
    │   │   ├── CampoOpcao.tsx         # Escolha única em cartões de toque
    │   │   ├── CampoMultiplo.tsx      # Marcação múltipla
    │   │   ├── CampoTexto.tsx
    │   │   ├── CampoSelecao.tsx       # Lista suspensa, para filtro
    │   │   ├── BarraProgresso.tsx
    │   │   ├── BarraDistribuicao.tsx  # Barra horizontal em div
    │   │   ├── Sanfona.tsx            # Bloco que abre ao clique, details nativo
    │   │   ├── QrCode.tsx
    │   │   └── CopiarLink.tsx
    │   └── dominio/             # Componentes que conhecem os conceitos do RePAL
    │       ├── Marca.tsx                 # A marca, em duas versões
    │       ├── Assinatura.tsx            # Assinatura do rodapé, com e sem link
    │       ├── Cabecalho.tsx             # Topo com navegação e saída
    │       ├── Sessao.tsx                # Provedor da sessão e hook useSessao
    │       ├── Protegido.tsx             # Guarda de rota autenticada
    │       ├── LimiteDeErro.tsx          # Rede de proteção contra exceção
    │       ├── GrupoEixo.tsx             # Um eixo: título, ajuda e seus campos
    │       ├── AjudaEixo.tsx             # Texto curto do que o eixo observa
    │       ├── LinhaAtividade.tsx        # Uma atividade na lista do docente
    │       ├── ComparacaoLinha.tsx       # Uma linha do confronto lado a lado
    │       ├── ComparacaoConversa.tsx    # As dimensões contra a conversa relatada
    │       ├── DistribuicaoPergunta.tsx  # As barras de um campo do registro
    │       └── TaxaResposta.tsx
    └── pages/
        ├── Entrada.tsx          # T1, sem sessão: acesso por link mágico
        ├── MinhasAtividades.tsx # T1, com sessão: lista e estado vazio
        ├── NovaAtividade.tsx    # T2
        ├── LinkEstudantes.tsx   # T3
        ├── FormularioEstudante.tsx # T4, rota pública
        ├── RespostasAtividade.tsx  # T5
        ├── EditarAtividade.tsx   # Edição, com os campos selados escondidos
        ├── RetornoPeriodo.tsx      # T6
        ├── Acervo.tsx              # T7
        ├── DeOndeVemIsto.tsx       # T8, rota pública
        └── NaoEncontrada.tsx       # Rota desconhecida
```

## Acesso ao Supabase

- Existe **um único** cliente, em `lib/supabase.ts`.
- Todo acesso ao banco passa por `services/`. Nenhum componente ou página chama o cliente
  diretamente.
- As funções de `services/` validam os parâmetros antes de chamar o Supabase. Parâmetro
  ausente ou inválido retorna `null` ou `false`, sem disparar requisição.
- As consultas do estudante e do acervo passam por funções do banco (`atividade_publica`,
  `acervo`, `respostas_agregadas`), e não por `select` em tabela, porque é nas funções que
  está o recorte de campos que protege o dado.

## Comandos

- `npm install` — instalar dependências
- `npm run dev` — servidor de desenvolvimento do Vite (porta 5173)
- `npm run build` — build de produção em `dist/`
- `npm run preview` — servir o build localmente
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint

O esquema do banco é aplicado manualmente no SQL Editor do Supabase, a partir de
`supabase/schema.sql`. Não há CLI de migração no projeto.

## Convenções de código

- **Linguagem:** TypeScript com tipagem explícita no retorno das funções de `services/`.
  Nenhum `any`.
- **Nomenclatura:** `camelCase` para variáveis e funções, `PascalCase` para tipos e
  componentes, arquivos de componente em `PascalCase.tsx`, os demais em `camelCase.ts`.
  Nomes em português, inclusive os campos do banco, porque o produto é institucional e quem
  vai mantê-lo depois lê português.
- **Valores das opções em código, rótulos em dado.** O banco guarda `horario`, a interface
  mostra "ajustado para caber no horário". Os rótulos vivem em `data/`, nunca espalhados
  pelos componentes.
- **Lógica pura separada de React:** `utils/` e `services/` não importam React nem manipulam
  DOM. Recebem dados e retornam dados, para serem testáveis isoladamente.
- **Estado local, sem gerenciador global.** O app tem sete telas e nenhuma precisa de estado
  compartilhado além da sessão. Nada de Redux, Zustand ou Context além do de autenticação.
- **Simplicidade antes de qualquer outra qualidade.** Entre duas soluções que resolvem o
  mesmo problema, vale a que é mais fácil de ler. Quem vai manter este código depois pode
  não ser quem o escreveu, e pode voltar a ele meses depois. Código esperto que exige
  releitura para ser entendido é um defeito, não uma virtude.
- **Um componente, uma função.** Cada componente faz uma coisa só e tem um nome que diz
  qual é. Se a descrição do que ele faz precisa de um "e" — "mostra a lista e calcula a
  taxa e exporta o CSV" — ele é dois ou três componentes.
- **Componente reaproveitável, não genérico.** Os componentes de `components/ui/` não
  conhecem nada do RePAL: recebem rótulo, valor e callback, e servem a qualquer tela. Os de
  `components/dominio/` conhecem os conceitos do produto (eixo, dimensão, atividade) e são
  reaproveitados entre as telas que tratam do mesmo conceito. `BarraDistribuicao`, por
  exemplo, é a mesma em T6 e no confronto; `Sanfona`, a mesma em T7 e T8.
- **Extrair na segunda vez, não na primeira.** Isto conclui a regra anterior com a da
  abstração prematura: markup que aparece uma vez fica na página; quando aparece pela
  segunda vez, vira componente. Não criar componente para um uso hipotético futuro.
- **Sinais de que falta extrair:** componente passando de ~80 linhas, página passando de
  ~150, mais de três props booleanas no mesmo componente, ternário aninhado dentro do JSX,
  ou a mesma sequência de classes do Tailwind repetida em três lugares. Qualquer um desses
  é motivo para extrair, não para comentar.
- **Sem abstração prematura.** Não criar camadas além do que a fase pede. Repetir um pouco
  de markup é melhor do que criar um componente com cinco props booleanas para cobrir casos
  que ainda não existem.
- **Navegação é link, nunca botão.** O que muda de tela é `<a>`, por `BotaoLink` ou `Link`;
  `<button>` fica para o que executa uma ação. Botão que navega quebra abrir em outra aba,
  o voltar do navegador e o anúncio do leitor de tela. E, se alguém esquecer de ligar o
  `onClick`, ele não faz nada e não acusa erro nenhum — foi assim que o único caminho
  para o formulário ficou morto por uma tarefa inteira.
- **Props explícitas.** Cada componente declara sua `interface Props` com os campos que
  usa. Nada de receber o objeto inteiro da atividade para ler dois campos, nem de passar
  props que o componente só repassa para baixo.
- **Sem comentário óbvio.** Comentar o porquê quando não for evidente — em especial nas
  cinco regras que não podem ser violadas, onde o comentário deve apontar para a seção do
  PRD que originou a decisão.
- **Acessibilidade:** os cartões de opção são `label` com `input` real, navegáveis por
  teclado. O formulário do estudante roda em celular e não pode depender de passar o mouse.
- **Commits:** mensagens curtas e descritivas, uma tarefa do `tasks.md` por commit quando
  possível.
- **Build versionado:** a pasta `dist/` é versionada junto com o código, e o apêndice da
  dissertação registra a versão de Node e o comando de build. O produto publicado precisa
  continuar funcionando sem depender de alguém conseguir recompilá-lo anos depois.
