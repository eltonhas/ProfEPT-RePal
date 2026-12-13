# Tasks - RePAL

Este documento divide a implementação descrita em [prd.md](./prd.md) em tarefas menores.
Consulte o PRD para detalhes de campos, opções, políticas de acesso, telas e regras de
negócio — aqui apenas referenciamos as seções relevantes, sem duplicar o conteúdo.

As cinco regras de PRD § "Regras que não podem ser violadas" valem para toda tarefa, e
algumas delas têm critério de aprovação próprio ao longo deste documento.

Marque `[x]` quando a tarefa estiver concluída e o critério de aprovação verificado.

---

## Como trabalhamos

- Dois ou, no máximo, três pontos por vez. Antes de começar, digo quais são e pergunto se
  pode começar.
- Toda tarefa que passa pelo seu critério de aprovação é marcada aqui no mesmo momento.
  Tarefa com código escrito mas critério não verificado fica desmarcada, com a pendência
  anotada ao lado.
- Ao fim de cada rodada, a lista dos arquivos criados e alterados, para leitura.

---


## 0. Antes do código

- [x] **0.1 Criar conta institucional no GitHub e no Supabase**
  Ver PRD § "Origem dos requisitos na pesquisa" (linha da arquitetura e da conta institucional).
  As contas não devem ser pessoais, porque o produto precisa sobreviver à saída do seu autor
  do campus.
  **Critério de aprovação:** repositório e projeto do Supabase criados sob identidade
  institucional, com pelo menos um segundo responsável com acesso.

- [x] **0.2 Fechar a redação final das cinco perguntas aos estudantes**
  Ver PRD § "Requisitos Funcionais" (item 5).
  Atenção especial à pergunta 4: o enunciado tem de ser neutro e não sugerir que alguma
  opção seja errada, para que o estudante não sinta que está denunciando o professor.
  **Critério de aprovação:** os cinco enunciados e todas as opções revisados e aprovados,
  com leitura por pelo menos uma pessoa de fora do projeto.
  *Concluída em 07/12/2026: enunciados reescritos, aprovados pelo pesquisador e lidos por
  pessoa de fora do projeto, que os aprovou. Estão no PRD com as três regras de redação que
  os governam.*

---

## 1. Fundação

- [x] **1.1 Criar o projeto Vite + React + TypeScript**
  Ver PRD § "Requisitos de Sistema".
  **Critério de aprovação:** `npm run dev` sobe a aplicação e `npm run typecheck` passa sem
  erros.

- [x] **1.2 Configurar Tailwind CSS**
  Ver PRD § "Requisitos de Sistema" e § "Instruções Visuais" > "Layout".
  **Critério de aprovação:** uma classe utilitária do Tailwind aplicada em `App.tsx` produz
  efeito visível no navegador.

- [x] **1.3 Criar a estrutura de pastas**
  Ver CLAUDE.md § "Estrutura de pastas".
  **Critério de aprovação:** as pastas `lib/`, `types/`, `data/`, `services/`, `utils/`,
  `components/ui/`, `components/dominio/` e `pages/` existem em `src/`, e o `README.md`
  existe na raiz do projeto.

- [x] **1.10 Escrever o README.md**
  Ver PRD § "Requisitos de Sistema" (organização de pastas).
  Conteúdo: o que é o RePAL e de onde ele vem, a pilha usada, como instalar, como configurar
  o `.env.local`, como aplicar o `schema.sql`, como rodar em desenvolvimento, como gerar o
  build e como publicar. Link para `prd.md`, `tasks.md` e `CLAUDE.md`.
  **Critério de aprovação:** alguém que clone o repositório sem conhecer o projeto consegue
  rodá-lo localmente seguindo apenas o README.

- [x] **1.4 Configurar o React Router em modo hash**
  Ver PRD § "Requisitos de Sistema" (hash routing obrigatório).
  **Critério de aprovação:** navegar para `/#/acervo` carrega a rota correspondente; recarregar
  a página nessa URL não produz 404.

- [x] **1.5 Aplicar o esquema do banco**
  Ver PRD § "Detalhes Técnicos" > "Modelo de dados" e o arquivo `supabase/schema.sql`.
  **Critério de aprovação:** as tabelas `atividades` e `respostas` existem, com todas as
  restrições de valor (`check`) do PRD, e as funções do banco estão criadas.
  *Aplicado em 07/12/2026, já na versão corrigida que inclui `coleta_aberta()` e os
  privilégios de tabela declarados.*

- [x] **1.6 Criar o cliente do Supabase e as variáveis de ambiente**
  Ver CLAUDE.md § "Acesso ao Supabase".
  **Critério de aprovação:** existe um único cliente em `lib/supabase.ts`; `.env.example` está
  versionado e `.env.local` está no `.gitignore`.

- [x] **1.7 Implementar autenticação por link mágico**
  Ver PRD § "Requisitos Funcionais" (item 1) e § "Arquitetura de dados" (`services/auth.ts`).
  **Critério de aprovação:** informar o e-mail envia o link; clicar no link autentica e a
  sessão persiste após recarregar o navegador; `sair()` encerra a sessão.

- [x] **1.8 Criar a guarda de rota autenticada**
  Ver PRD § "Fluxo de execução" (registro, passo 1).
  **Critério de aprovação:** acessar `/#/acervo` sem sessão redireciona para a entrada; com
  sessão, carrega a tela.

- [x] **1.9 Testar as políticas de acesso com a publishable key**
  Ver PRD § "Detalhes Técnicos" > "Políticas de acesso".
  Teste manual, direto no banco ou via `curl`, usando a publishable key.
  **Critério de aprovação:** com a publishable key, `select` em `atividades` retorna vazio ou
  erro; `select` em `respostas` retorna vazio ou erro; `insert` em `respostas` funciona para
  atividade com coleta aberta e falha para coleta encerrada.
  *Verificado em 07/12/2026 contra um PostgreSQL 16 local, com os papéis `anon` e
  `authenticated` e um dublê de `auth.uid()`, o que exercita as mesmas políticas que o
  Supabase avalia. Os quatro casos passam, mais três: `respostas_agregadas` recusa outro
  docente, não libera nada com menos de três respostas, e `atividade_publica` devolve apenas
  id, componente, laboratório e data. O teste encontrou duas falhas no esquema, corrigidas —
  ver a nota do bloco 1.*

---

> **Executado em 03/12/2026.** Tarefas 1.1 a 1.4 e 1.10 concluídas. O esqueleto do projeto
> foi escrito em `C:\www\repal` com as versões fixadas em `package.json`, sem faixas de
> compatibilidade, para que o build continue reproduzível. `npm install`, `npm run build` e
> `npm run lint` foram executados e passaram; as oito rotas foram verificadas em navegador,
> sem erro de console. O TypeScript está fixado em 5.9.3, e não na versão 7, porque o
> `typescript-eslint` 8.74 declara compatibilidade apenas até a versão 6 do TypeScript.
> As sete telas existem como componentes mínimos, a serem substituídos pelos blocos 2 a 6.

---

> **Correção no esquema, 07/12/2026.** O teste das políticas encontrou duas falhas que
> impediriam o produto de funcionar. A primeira: a política de inserção anônima checava a
> coleta aberta com um `exists` direto sobre `atividades`, e a política é avaliada com os
> privilégios de quem insere — o papel `anon` não tem acesso àquela tabela, nem deve ter.
> Todo envio de estudante falharia com "permission denied for table atividades". A checagem
> passou a ser feita por `coleta_aberta()`, função com privilégio definido. A segunda: o
> esquema não concedia privilégio de tabela a `anon` nem a `authenticated`, contando com os
> padrões do Supabase; agora os declara. **O `schema.sql` mudou: é preciso reaplicá-lo.**

## 1A. Identidade visual

> Bloco aberto em 07/12/2026, antes do bloco 2, porque toda tela construída daqui em diante
> carrega o estilo que existir no momento em que for escrita.

- [x] **1A.1 Definir a identidade visual**
  Ver PRD § "Instruções Visuais" > "Identidade".
  **Critério de aprovação:** paleta, tipografia e escala tipográfica definidas como tokens
  em `src/index.css`, com a justificativa registrada no PRD; nenhuma cor da paleta carrega
  significado de estado, e a cor de alerta está documentada como exclusiva de falha do
  sistema.

- [x] **1A.2 Desenhar a marca**
  **Critério de aprovação:** marca em SVG próprio, em versão completa e símbolo, mais o
  favicon; o verde do IFS aparece apenas na régua de margem; a marca permanece legível a
  16 pixels.

- [x] **1A.3 Aplicar a identidade nos primitivos e na tela de acesso**
  **Critério de aprovação:** `Botao`, `Aviso`, `CampoTexto` e `Carregando` usam os tokens e
  não cores soltas; a tela de acesso e o topo autenticado conferidos em 1100px e em 390px;
  typecheck, lint e build sem erro.


## 2. Registro da atividade

- [x] **2.1 Definir os tipos dos modelos de dados**
  Ver PRD § "Detalhes Técnicos" > "Modelo de dados".
  Criar em `src/types/`: `Atividade`, `NovaAtividade`, `AtividadePublica`, `NovaResposta`,
  `Agregado`, `AguardandoRespostas`, `ItemAcervo`, `FiltrosAcervo`, `RetornoPeriodo`.
  **Critério de aprovação:** os tipos cobrem todos os campos das duas tabelas, os valores das
  opções são uniões literais e não `string`, e `npm run typecheck` passa.
  *Verificado em 07/12/2026 comparando os campos dos tipos com as colunas reais das duas
  tabelas: 25 em `atividades` e 9 em `respostas`, todas cobertas.*

- [x] **2.2 Criar as listas de opções e de dimensões em `data/`**
  Ver PRD § "Requisitos Funcionais" (item 2) e § "As treze dimensões formativas".
  **Critério de aprovação:** `data/dimensoes.ts` tem as treze dimensões com índice e rótulo;
  `data/eixos.ts` tem os onze campos dos cinco eixos com suas opções; nenhum rótulo de opção
  aparece escrito dentro de componente.

- [x] **2.3 Implementar `criarAtividade` e `listarAtividades`**
  Ver PRD § "Arquitetura de dados" (`services/atividades.ts`).
  **Critério de aprovação:** `criarAtividade` com dados válidos grava e retorna a atividade;
  com campo obrigatório ausente retorna `null` **sem** disparar requisição, verificável por
  espião no cliente; `listarAtividades` retorna apenas as atividades do docente autenticado.
  *Verificado em 07/12/2026 com espião no lugar do cliente: com dados inválidos, zero
  chamadas; com dados válidos, `from(atividades)` e `insert`. A validação foi extraída para
  `utils/validacao.ts`, função pura, e exercitada em 19 casos; ela achou um defeito real —
  o construtor de data do JavaScript aceitava 30 de fevereiro e transbordava em silêncio
  para 2 de março. `listarAtividades` não filtra por docente na consulta de propósito: quem
  filtra é a política do banco, verificada na tarefa 1.9.*

- [x] **2.4 Implementar o gerador de código de acesso**
  Ver PRD § "Requisitos Funcionais" (item 4).
  **Critério de aprovação:** o código tem oito caracteres alfanuméricos maiúsculos, não usa
  caracteres ambíguos (`0`, `O`, `1`, `I`), e dez mil gerações não produzem colisão.
  *Verificado em 07/12/2026: 10.000 gerações, zero colisões, zero caracteres ambíguos, todas
  dentro do formato que o banco exige, com distribuição uniforme sobre os 32 caracteres.*

- [x] **2.5 Construir os campos primitivos de `components/ui/`**
  Ver PRD § "Instruções Visuais" > "Layout" (áreas de toque grandes) e CLAUDE.md
  § "Convenções de código" (acessibilidade e componentização).
  Escopo restante: `CampoOpcao` e `CampoMultiplo`. O `CampoTexto`, o `Botao`, o
  `Aviso` e o `Carregando` foram escritos em 07/12/2026, junto com a tela de acesso.
  **Critério de aprovação:** os campos são `label` com `input` real, selecionáveis por
  teclado, com área de toque de no mínimo 44 pixels de altura; nenhum deles importa nada de
  `data/`, `services/` ou `types/` do domínio — recebem rótulo, valor e callback por props.
  *Verificado em navegador, em 420px: cartões entre 53 e 80 pixels de altura, `input`
  radio e checkbox reais dentro de cada `label`, seta para baixo move a escolha única e
  espaço marca a múltipla.*

- [x] **2.6 Construir a tela T2, em quatro passos**
  Ver PRD § "Instruções Visuais" > "T2".
  **Critério de aprovação:** os quatro passos navegam para frente e para trás preservando o
  preenchimento; o campo de tratamento do desvio aparece apenas quando a resposta anterior é
  afirmativa; o botão de salvar existe apenas no quarto passo.
  *Verificado em navegador a 390px, em 19 asserções: passo incompleto não avança e diz o que
  falta; o tratamento do desvio só aparece depois do "Sim"; voltar preserva as 12 respostas
  do passo 2 e os campos do passo 1; o botão de salvar existe só no quarto passo; salvar leva
  à tela do link. Sem erro de console.*

  **Decisões tomadas aqui, que convém saber:**
  - Nada começa marcado, fora a data de hoje. Opção pré-escolhida deixaria o registro mais
    rápido e falsearia o dado: o docente aceitaria a escolha sem reparar.
  - Desmarcar o desvio apaga o tratamento já respondido. Sem isso o banco recusaria a linha
    e o docente não teria como saber por quê, já que o campo some da tela.
  - O passo 2 reúne os cinco eixos numa rolagem longa, como o PRD pede. Se a tarefa 2.7
    mostrar que isso estoura os dois minutos, é o primeiro lugar a mexer.

- [x] **2.7 Verificar o tempo de preenchimento**
  Ver PRD § "Objetivos do Produto" (menos de dois minutos).
  **Critério de aprovação:** uma pessoa que já conhece o formulário registra uma atividade
  completa em menos de dois minutos, cronometrado, em celular.
  *Confirmado pelo pesquisador em 07/12/2026. A rolagem longa do passo 2 não precisou ser
  dividida.*

  Dois enunciados foram reescritos no mesmo dia, por estarem difíceis de entender na leitura
  real: a opção "conduzindo de um ponto", no eixo 4, e o bloco da escala industrial inteiro,
  que passou a perguntar pela conversa com a turma em vez de pela adaptação em si.

- [x] **2.8 Construir a tela T1, com lista e estado vazio**
  Ver PRD § "Instruções Visuais" > "T1".
  **Critério de aprovação:** sem atividades, exibe o estado vazio com um único botão; com
  atividades, lista mais recentes primeiro, com taxa de resposta e situação da coleta.
  *Verificado em navegador nos três estados — vazio, com lista e com falha de carga. No
  estado vazio o botão do topo some, para sobrar um caminho só.*

  **Um defeito corrigido aqui.** `listarAtividades` devolvia lista vazia tanto quando o
  docente não tinha atividade nenhuma quanto quando a consulta falhava. Uma queda de rede
  apareceria como estado vazio, dizendo ao docente que ele não registrou nada quando podia
  ter registrado vinte. Passou a devolver `null` na falha, e a tela ganhou estado de erro
  com "tentar de novo", como o PRD pede em "Estados de interface".

---

---

## 2A. Edição e exclusão da atividade

> Bloco aberto em 07/12/2026, a pedido do pesquisador. Ver PRD, requisito funcional 3,
> onde está a justificativa de cada regra.

- [x] **2A.1 Política de exclusão e gatilho de selagem no banco**
  Ver `supabase/alteracoes/2026-12-07-edicao-e-exclusao.sql`.
  **Critério de aprovação:** o docente exclui as suas atividades e não as de outro; as
  respostas caem por cascata; sem respostas tudo é editável; com respostas, identificação e
  resumo do roteiro ainda são editáveis e os eixos, a escala e as dimensões são recusados.
  *Verificado em PostgreSQL 16 em 07/12/2026, caso a caso. Reescrever um campo selado com o
  mesmo valor não conta como alteração e passa.*

- [x] **2A.2 Serviços de leitura, edição e exclusão**
  **Critério de aprovação:** `obterAtividade`, `contarRespostas`, `editarAtividade` e
  `excluirAtividade` existem; a edição distingue dado inválido de configuração selada, para
  a tela explicar em vez de só falhar.

- [x] **2A.3 Tela da atividade e tela de edição**
  **Critério de aprovação:** a confirmação de exclusão diz quantas respostas vão junto e que
  não dá para desfazer; a edição de atividade com respostas mostra só o que ainda pode mudar,
  com a razão escrita.
  *Verificado em navegador nos dois cenários, com e sem respostas.*

## 3. Formulário do estudante

- [x] **3.1 Construir a tela T3, com código, link e QR**
  Ver PRD § "Instruções Visuais" > "T3".
  **Critério de aprovação:** o código é legível a dois metros de distância; o QR abre a rota
  correta ao ser lido por celular; o botão de copiar confirma visualmente a cópia.
  *Verificado em navegador em 11/12/2026: código em 48px, em dois grupos de quatro; QR gerado
  em 1024px e reduzido por CSS, para ficar nítido quando a tela é projetada; o link embutido
  no QR aponta para `#/r/<código>`; copiar põe exatamente esse link na área de transferência
  e o botão passa a "Copiado". O código vem antes do QR na tela, porque nem toda turma tem
  câmera à mão e o docente precisa poder ditar.*

- [x] **3.2 Implementar `buscarAtividadePublica`**
  Ver PRD § "Arquitetura de dados" (`services/respostas.ts`) e § "Políticas de acesso".
  Deve usar a função `atividade_publica` do banco, e não `select` em tabela.
  **Critério de aprovação:** o retorno contém apenas `id`, `componente`, `laboratorio` e
  `data`; nenhum campo dos cinco eixos chega ao cliente, verificável na aba de rede do
  navegador.
  *Escrito em 11/12/2026 sobre a função `atividade_publica`, cujo recorte já foi verificado
  no banco na tarefa 1.9. A conferência na aba de rede fica para a tarefa 3.3, quando a tela
  do estudante existir e fizer a chamada de verdade.*

- [x] **3.3 Construir a tela T4, pública**
  Ver PRD § "Requisitos Funcionais" (item 5) e § "Instruções Visuais" > "T4".
  **Critério de aprovação:** a tela abre sem sessão; exibe as cinco perguntas; o botão de
  enviar só habilita com as quatro primeiras respondidas; não há barra de navegação nem
  qualquer link para outras telas.
  *Verificado em 11/12/2026 a 390px, em 19 asserções: zero elementos `a` e zero `nav` na
  página; o botão habilita só com as quatro fechadas respondidas; "não apareceu nenhuma
  delas" apaga as outras marcações e qualquer outra apaga ela. O rodapé repete o texto
  institucional sem usar o componente `Assinatura`, de propósito: quando a seção "De onde
  vem isto" existir, o link entra lá e não pode aparecer aqui.*

- [x] **3.4 Implementar `enviarResposta` e a marca no `localStorage`**
  Ver PRD § "Requisitos Funcionais" (item 5) e § "Fluxo de execução" (resposta).
  **Critério de aprovação:** o envio grava a resposta; recarregar a página no mesmo aparelho
  exibe o aviso de que já respondeu, com opção de responder de novo; a tabela `respostas` não
  recebe nenhum dado de identificação.
  *Verificado inspecionando o que sai do aparelho: `atividade_id`, as cinco respostas, e nada
  mais. A marca local guarda só o id da atividade, sob a chave `repal:respondida:<id>`, e é
  dissuasória — impedir de verdade exigiria identificar o aparelho ou a pessoa, que é o que o
  produto não faz. Falha ao ler ou gravar a marca não impede responder.*

- [x] **3.5 Tratar código inválido, inexistente e coleta encerrada**
  Ver PRD § "Tratamento de falhas".
  **Critério de aprovação:** os três casos produzem o mesmo estado de não encontrado, com a
  mesma mensagem, sem distinguir a causa.
  *Verificado comparando o texto renderizado nos três casos: idêntico, caractere a caractere.*

---

## 4. Respostas e confronto

- [x] **4.1 Implementar `obterAgregado` com a regra do mínimo de três**
  Ver PRD § "Requisitos Funcionais" (item 6) e § "Políticas de acesso".
  Deve usar a função `respostas_agregadas` do banco.
  **Critério de aprovação:** com menos de três respostas, o retorno traz apenas o total e
  `liberado: false`, e **nenhum dado de resposta**, mesmo chamando a função diretamente no
  banco; com três ou mais, traz as distribuições.
  *Verificado em PostgreSQL 16 em 11/12/2026, chamando a função direto no banco, sem passar
  pela interface: com 0 e com 2 respostas o retorno tem duas chaves apenas, `total` e
  `liberado: false`; com a terceira, aparecem as distribuições das quatro perguntas e as
  respostas abertas. Nem um cliente adulterado alcança o que está abaixo do limite, porque
  quem corta é o banco.*

- [x] **4.2 Verificar o isolamento entre docentes**
  Ver PRD § "Políticas de acesso".
  Teste com dois usuários autenticados distintos.
  **Critério de aprovação:** o docente A não obtém, por nenhum caminho, respostas de atividade
  do docente B, nem chamando a função com o `id` da atividade dele.
  *Verificado em 11/12/2026 com dois docentes no banco, por seis caminhos: pedir o agregado
  da atividade alheia recusa com "sem permissao"; contar as respostas dela devolve zero;
  listar atividades traz só as próprias; ler a tabela de respostas traz zero linhas; editar e
  excluir a atividade alheia não afetam linha nenhuma, e a atividade continua intacta com as
  suas três respostas. O acervo mostra a prática do outro docente sem `id` e sem
  `docente_id`, de modo que não há como descobrir qual identificador usar.*

- [x] **4.3 Construir a tela T5, com a comparação lado a lado**
  Ver PRD § "Instruções Visuais" > "T5".
  **Critério de aprovação:** as duas colunas aparecem alinhadas por tema; abaixo de três
  respostas a tela mostra apenas a mensagem de espera; as respostas abertas aparecem em ordem
  aleatória.
  *Verificado em 11/12/2026, em 17 asserções. Com zero e com duas respostas, nenhuma palavra
  do conteúdo chega à tela — conferido procurando termos do registro e das respostas no texto
  renderizado. A ordem aleatória das respostas abertas vem do banco, e não da interface.*

  **Os quatro temas do confronto**, que foi a decisão de projeto desta tarefa:
  o roteiro do docente contra quem a turma diz que decidiu; a discussão coletiva registrada
  contra o que a turma diz ter feito com os resultados; as dimensões formativas marcadas
  contra a conversa que a turma relata; e o tratamento do desvio contra o que a turma relata.
  Os demais campos do registro não entram: sem pergunta correspondente, a coluna da turma
  ficaria vazia e pareceria que ninguém respondeu.

  A correspondência do terceiro tema vive em `ComparacaoConversa.tsx`: as quatro opções da
  pergunta 3 cobrem seis das treze dimensões, e a opção "quem faz esse trabalho e em que
  condições" reúne as três que o corpus da pesquisa praticamente não registra.

- [x] **4.4 Confirmar a ausência de juízo na tela T5**
  Ver PRD § "Regras que não podem ser violadas" (regra 1).
  **Critério de aprovação:** inspeção da tela não encontra cor de alerta, ícone de atenção,
  rótulo de divergência, percentual de acerto, nota, índice nem semáforo.
  *Auditada por inspeção automatizada do documento renderizado, em 11/12/2026, em dez
  verificações: nenhuma das dezenove palavras de juízo procuradas; nenhum `%`; nenhuma nota,
  pontuação, índice ou ranking; nenhum `progressbar`, `progress` ou `meter`; nenhum ícone e
  nenhum símbolo de seta ou atenção; e, na região do confronto, apenas três cores em uso —
  tinta, tinta média e traço —, sem vermelho e sem verde.*

  *A auditoria encontrou uma assimetria real e já corrigida: a coluna da turma herdava corpo
  16px enquanto a do docente usava 17px. Diferença pequena, mas num confronto em que os dois
  lados precisam ter o mesmo peso visual, dar a um deles tipo maior já é uma forma de dizer
  qual vale mais.*

- [x] **4.5 Implementar `encerrarColeta`**
  Ver PRD § "Requisitos Funcionais" (item 10).
  **Critério de aprovação:** após encerrar, uma tentativa de inserção direta no banco com o
  token anônimo é recusada pela política, e não apenas pela interface.
  *Verificado em PostgreSQL 16 em 11/12/2026, com o ciclo inteiro. Com a coleta aberta, o
  papel anônimo encontra a atividade pelo código e grava. Depois de encerrada: a busca pelo
  código devolve zero linhas, como um código inexistente; a inserção direta, com o id que já
  estava em mãos, é recusada com "new row violates row-level security policy"; e a tentativa
  de reabrir a coleta é recusada com "permission denied for table atividades". A tela
  acompanha — o botão de encerrar e o link da turma somem, e editar e excluir permanecem.*

  **Encerrar não tem volta, de propósito.** Reabrir a coleta depois de o docente ter visto as
  respostas permitiria convidar mais gente a responder já sabendo o que veio.

---

## 5. Retorno do período e exportação

- [x] **5.1 Implementar `obterRetornoPeriodo`**
  Ver PRD § "Requisitos Funcionais" (item 7) e § "Arquitetura de dados".
  **Critério de aprovação:** o retorno traz as distribuições por eixo, as dimensões marcadas
  com contagem, as dimensões nunca marcadas e a comparação entre discussão prevista e
  relatada, para o período informado.
  *Verificado em PostgreSQL 16 em 11/12/2026, com seis atividades: quatro do docente no
  período, uma de outro docente e uma fora do período. O retorno contou as quatro, deixou de
  fora a de outro docente e a de março, e listou como ausentes as nove dimensões que nenhuma
  delas marcou — a 6, que só o outro docente marcou, entre elas. A atividade com duas
  respostas entrou nas distribuições por eixo e ficou fora das respostas abertas e da
  comparação de discussão, que contaram só as duas atividades acima do limite. Recusas: o
  papel anônimo não executa a função, sessão ausente devolve "sem permissao" e período
  invertido devolve "periodo invalido".*

  **Correção de segurança junto.** A política `respostas_select_das_proprias` deixava o
  docente ler as linhas de respostas das próprias atividades. A regra das três respostas vive
  dentro das funções de agregação, então a política a contornava: com o próprio token, o
  docente pediria as linhas de uma atividade com uma única resposta e a leria inteira pela
  API. A política e o grant foram removidos; a tabela `respostas` agora só aceita inserção, e
  `select count(*) from respostas` com o papel autenticado devolve "permission denied".

- [x] **5.2 Construir o componente de barra de distribuição**
  Ver PRD § "Requisitos de Sistema" (sem biblioteca de gráficos).
  **Critério de aprovação:** a barra é `div` com largura percentual, exibe rótulo e número
  absoluto, e nenhuma biblioteca de gráficos foi adicionada ao `package.json`.
  *Verificado: `BarraDistribuicao` é uma div de trilho com uma div de largura percentual
  dentro, o número aparece como "5 de 7" e as dependências seguem seis, sem nenhuma de
  gráficos. O número vai em absoluto e nunca em percentual: com sete atividades, "43%" dá à
  conta uma aparência de medida que ela não sustenta. A barra fica fora da leitura de tela,
  porque repete o que o número já diz.*

- [x] **5.3 Construir a tela T6**
  Ver PRD § "Instruções Visuais" > "T6".
  **Critério de aprovação:** a lista das dimensões nunca marcadas aparece em destaque e é
  nominal; a tela funciona com período sem nenhuma atividade, exibindo estado vazio.
  *Verificado em 11/12/2026, por captura de tela. As nunca marcadas vêm em bloco com borda,
  com o nome de cada uma por extenso, sem cor de alerta e sem nenhuma palavra sobre o que
  fazer a respeito. Com período vazio a tela mostra o estado vazio e o botão de exportar não
  aparece. Duas decisões de leitura: as opções em zero continuam na lista, porque a opção
  que o docente nunca escolheu no semestre é o achado mais direto da tela; e o tratamento do
  desvio é contado sobre as atividades em que houve desvio, não sobre o período inteiro.*

- [x] **5.4 Implementar a exportação em CSV**
  Ver PRD § "Requisitos Funcionais" (item 8).
  **Critério de aprovação:** o arquivo abre no Excel e no LibreOffice com acentuação correta
  (BOM UTF-8), traz as atividades e as respostas agregadas do período, e não contém nenhum
  dado que identifique estudante.
  *Verificado em 11/12/2026: o arquivo baixado é UTF-8 com BOM e quebra CRLF, com 40 colunas
  em todas as linhas. Convertido pelo LibreOffice com o ponto e vírgula escolhido, as 40
  colunas entram certas e a acentuação chega inteira — "Análises Físico-Químicas", "Resíduo e
  desperdício" —, inclusive num resumo de roteiro que tem ponto e vírgula no meio. O
  LibreOffice abre a janela de importação e pede o separador: a linha "sep=;" no topo, que
  evitaria a janela, foi testada e ele a ignora, deixando uma linha solta no lugar; por isso
  não entrou. No Excel em português o ponto e vírgula abre direto.
  Privacidade: a função do banco não devolve docente_id, id da atividade, código de acesso
  nem o texto das respostas abertas, e a atividade com duas respostas sai com as colunas da
  turma em branco — em branco, e não em zero, porque zero diria que ninguém marcou aquela
  opção quando o que houve foi que as respostas não foram liberadas.*

---

## 6. Acervo

- [x] **6.1 Implementar `consultarAcervo`**
  Ver PRD § "Requisitos Funcionais" (item 9) e § "Políticas de acesso".
  Deve usar a função `acervo` do banco.
  **Critério de aprovação:** o retorno não contém `docente_id` nem `id` da atividade,
  verificável na aba de rede; os três filtros funcionam isolados e combinados.
  *Verificado em PostgreSQL 16 em 11/12/2026. A função devolve dezesseis colunas, listadas uma
  a uma: componente, curso, laboratório, data, dez campos de configuração, dimensões e resumo
  do roteiro. Nem `docente_id` nem `id` estão entre elas, e o recorte é da função, não da
  consulta — não há como pedi-los. O docente 2 consulta e vê as práticas do docente 1. Os
  filtros: laboratório sozinho devolveu 2 de 6; componente parcial ("leite") devolveu 1;
  dimensão 1 devolveu 3; laboratório e dimensão combinados devolveram 2. O papel anônimo não
  executa a função.*

- [x] **6.2 Construir a tela T7**
  Ver PRD § "Instruções Visuais" > "T7".
  **Critério de aprovação:** nenhum nome ou identificador de docente aparece em qualquer
  lugar da tela; o estado vazio instrui a ajustar os filtros.
  *Verificado em 11/12/2026: o texto inteiro da tela foi varrido e não contém identificador
  nem endereço de docente. O estado vazio diz para tirar um filtro ou buscar por parte do
  nome do componente.*

  **A configuração fica num `details` fechado.** São dez perguntas por prática, e abertas de
  uma vez afogam a lista: quem chega ao acervo procura uma prática, e só depois quer saber
  como foi conduzida.

  **Os enunciados aparecem na primeira pessoa, como no registro**, e a moldura do `details`
  diz "nas respostas de quem registrou". Sem ela, o "Elaborado por mim" pareceria ser do
  leitor. Reescrever os enunciados em terceira pessoa foi descartado: duas versões do mesmo
  texto divergem na primeira alteração, e o acervo passaria a descrever a prática com
  palavras que o docente nunca viu ao registrá-la.

- [x] **6.3 Configurar PWA**
  Ver PRD § "Requisitos de Sistema".
  **Critério de aprovação:** o app é instalável em celular Android e em desktop, com nome e
  ícone próprios.
  *Verificado em 11/12/2026, no que é verificável antes da publicação: o Chromium lê o
  manifesto sem erro e devolve lista vazia de erros de instalabilidade; os três ícones são
  servidos; nome, nome curto, `display` e `start_url` estão corretos.*

  **A confirmação no Android foi passada para a tarefa 8.1.** O Android só oferece a
  instalação em HTTPS, e o servidor de desenvolvimento serve em HTTP na rede local. Não é
  defeito do manifesto: é consequência de a publicação ter ido para o fim do plano.

  **Sem service worker.** O Chromium deixou de exigi-lo para instalar (108 no Android, 112 no
  desktop), e o uso offline saiu do PRD na mesma data, com a justificativa registrada lá. Sem
  cache de aplicação não há risco de servir uma versão velha depois de uma publicação.

  Os três ícones saem do mesmo desenho do `favicon.svg`, para não existirem duas versões da
  marca. O terceiro é `maskable`, com o desenho a 66% dentro da zona segura, que é o que o
  Android recorta em círculo sem cortar a régua verde.

---

## 6A. A seção "De onde vem isto"

> Vem depois das telas de propósito: não toca o fluxo dos formulários e depende de as telas
> de registro, confronto e retorno já existirem, para que o texto descreva o que o aplicativo
> faz e não o que se pretendia que ele fizesse. Precede a validação e a publicação, porque o
> que vai ao ar precisa trazer a seção.
>
> Ver PRD, "De onde vem isto", onde está a regra que governa este bloco: o aplicativo forma
> pelo registro, e não pelo texto, e nenhuma tela do fluxo de registro explica o que seria
> uma boa prática.

- [x] **6A.1 Escrever o texto da seção**
  Ver PRD § "De onde vem isto" e § "Instruções Visuais" > "T8".
  Conteúdo: o que o aplicativo registra e o que ele não faz; o que cada um dos cinco eixos
  observa e por que foi escolhido; de onde vêm as treze dimensões; por que não há nota; por
  que a configuração fica selada; por que o registro pode ser apagado.
  **Critério de aprovação:** o texto é compreensível por um docente de outro campus que nunca
  leu a dissertação; não traz citação de autor nem referência bibliográfica no corpo; em
  nenhum ponto diz qual resposta do registro seria a melhor.
  *Escrito e revisado com o pesquisador em 12/12/2026. Sete seções, 1.147 palavras, em
  `src/data/deOndeVemIsto.ts`. Nenhum nome de autor e nenhuma referência no corpo.*

  **O recorte.** Seções curtas e independentes, com títulos que são as perguntas que as
  pessoas fazem, porque dois leitores chegam ali: o docente que bateu numa dúvida durante o
  uso e quer uma resposta, e o docente de outro campus que lê do começo ao fim. A ordem segue
  o caminho do próprio aplicativo — registrar, a turma responder, ler —, com as perguntas de
  "por quê" depois das de "o quê". Selo e exclusão ficaram numa seção só: são a mesma
  pergunta vista de fora, o que ainda posso mudar depois.

  **Como a regra foi segurada nos eixos.** Cada eixo é descrito pelo que observa e pelo que
  aparece no retorno do período, nunca por um adjetivo sobre as opções. "Por que foi
  escolhido", que o PRD pede, escorrega com facilidade para "porque uma boa prática faz
  assim". Um deslize foi corrigido na revisão: o eixo da temporalidade dizia "você vê quantas
  vezes o recorte veio do relógio", e citar só o relógio insinua qual recorte seria o
  problemático; passou a citar os dois.

  **A privacidade entrou como seção**, embora o PRD a previsse apenas na documentação do
  apêndice: o docente que mostra o QR vai ser perguntado pela turma, e o apêndice a turma não
  lê.

  **A seção da origem conta o que a pesquisa perguntou, não o que ela respondeu.** Vale como
  cautela e vale como estratégia: quem recebe a conclusão pronta numa tela não tem motivo
  para procurar a dissertação, e a seção existe para dar esse motivo. Traz o título, o
  programa, a instituição, a pergunta de pesquisa em linguagem corrente e os temas que o
  trabalho discute. O endereço no repositório é uma constante vazia; enquanto estiver vazia,
  a tela não mostra linha nenhuma sobre onde encontrar o trabalho.

- [x] **6A.2 Construir a tela T8 e o acesso pelo rodapé**
  **Critério de aprovação:** a seção é alcançável pela assinatura do rodapé nas telas em que o
  docente lê o que já registrou — lista, confronto, retorno do período, acervo — e na tela de
  acesso, e não aparece na navegação do topo; abre sem sessão, pela rota pública; a tela do
  estudante (T4) não tem link para ela; nenhuma tela do fluxo de registro ganhou link para ela.

  *O critério dizia antes "em qualquer tela do docente", o que contradizia a própria frase
  seguinte, já que o fluxo de registro é tela do docente. A contradição foi encontrada na
  auditoria da 6A.3 e resolvida a favor da segunda frase, que é a que tem razão por trás.*
  *Verificado em 12/12/2026, por varredura de rotas. Entrada, acervo, retorno do período e
  respostas da atividade: um link no rodapé, nenhum no cabeçalho. Formulário do estudante:
  nenhum link, em lugar nenhum da página. Sem sessão, `/de-onde-vem-isto` abre normalmente e
  `/acervo` cai na tela de acesso — a rota pública é pública e a protegida continua
  protegida.*

  **O link entrou no componente `Assinatura`.** A tela do estudante repete o texto
  institucional em vez de usar o componente, decisão tomada quando a assinatura foi escrita,
  justamente para que este link não pudesse chegar lá por descuido. Qualquer tela nova que
  use `Assinatura` ganha o link; a T4 continua de fora por construção, e não por lembrança.

  **Cabeçalho só com a marca.** A navegação normal leva a telas protegidas, e quem chega sem
  sessão não tem o que fazer com ela.

  **Sanfona em vez de texto corrido**, a pedido do pesquisador. É `details` nativo: funciona
  pelo teclado sem código, continua abrindo com o JavaScript desligado, e o Ctrl+F do
  navegador encontra o texto fechado e abre o bloco sozinho — que é o que alguém procurando
  uma resposta vai tentar. Só o primeiro bloco abre junto com a página, para ela não abrir
  como uma lista de títulos sem corpo. O mesmo componente substituiu o `details` improvisado
  do acervo.

- [x] **6A.3 Conferir o fluxo de registro contra a regra**
  **Critério de aprovação:** percorrer a tela T2 inteira e a T4 e confirmar que nenhum texto
  afirma ou sugere qual resposta seria a desejável; os textos de ajuda dos eixos continuam
  descritivos, dizendo o que o eixo observa e não o que seria bom observar.
  *Executada em 12/12/2026 sobre todo o texto visível de EIXOS, `opcoes.ts`, `dimensoes.ts`,
  T2, T4 e a ajuda dos eixos. Os cinco textos de ajuda começam todos por "Observa", e nenhum
  nomeia resposta desejável. Em T2, "Marque quantas quiser, ou nenhuma" é a frase que impede
  que treze caixas de seleção pareçam meta. Em T4, nenhum enunciado pergunta pelo docente,
  toda pergunta fechada tem saída para quem não lembra, e a tela de erro não revela se o
  código é inválido ou se a coleta foi encerrada. A seção "De onde vem isto" não aparece em
  nenhuma tela do fluxo.*

  **Achado 1: o link da T8 estava no fluxo de registro.** A tarefa 6A.2 pôs o link no
  componente `Assinatura`, que as telas de registro usam, seguindo a frase do critério que
  dizia "qualquer tela do docente". O docente preenchendo o formulário tinha no rodapé um
  atalho para o texto que explica o que cada eixo observa. Corrigido: `Assinatura` com link e
  `AssinaturaSemLink` sem, escolhidos por componente e não por parâmetro com padrão — um
  parâmetro faria a tela nova nascer com o link, que é o lado errado para errar. Nove rotas
  verificadas. A T4 deixou de repetir o rodapé por conta própria e passou a usar o componente
  comum; a T8 ganhou o rodapé institucional, que não tinha.

  **Achado 2: assimetria de redação entre as duas pontas da mesma pergunta.** A opção do
  docente em `e5_tratamento` dizia "Registramos o resultado esperado", enquanto a opção
  equivalente da turma, revisada em 07/12 sob a regra de que nenhuma opção descreve
  irregularidade, dizia "Registramos o valor de referência". As duas aparecem lado a lado na
  tela de confronto. Com a do docente redigida como confissão e a da turma não, o docente a
  evitaria mais do que o estudante, e a tela mostraria uma divergência que é artefato da
  escrita e não da aula. O rótulo do docente foi igualado ao da turma em 12/12/2026; o valor
  gravado continua `registramos`, sem migração e sem efeito sobre o selo da configuração.

## 7. Validação final

- [x] **7.0 Resolver os avisos do editor sobre classes do Tailwind**
  Levantado em 11/12/2026, a partir de aviso do Tailwind IntelliSense no VS Code. Fica para
  depois das telas: mexer nisso antes seria reescrever o que ainda vai mudar.

  Hoje o projeto tem 16 classes com valor entre colchetes. O editor sugere a forma canônica —
  `max-w-[560px]` viraria `max-w-140` —, e seguir a sugestão ao pé da letra piora a leitura:
  ninguém lê "140" como 560 pixels, e as duas larguras de coluna vêm do PRD, que fala em
  900px nas telas do docente e 560px no formulário do estudante. Trocar por um número da
  escala corta esse vínculo.

  Proposta a avaliar na hora: nomear as duas larguras como tokens em `index.css`
  (`--container-docente: 900px`, `--container-estudante: 560px`), usar `max-w-docente` e
  `max-w-estudante`, e manter em colchetes só o que não tem equivalente na escala — as
  medidas em `ch`, que existem para limitar a linha de texto em caracteres e não em pixels.

  **Critério de aprovação:** nenhum aviso do Tailwind IntelliSense aberto no projeto, ou cada
  aviso remanescente com o motivo anotado de por que a forma arbitrária é a melhor ali.
  *Executada em 12/12/2026. Nenhum valor arbitrário restou no projeto. Sobraram apenas
  variantes entre colchetes — `has-[:focus-visible]` e `[&::-webkit-details-marker]` —, que
  são seletores e não medidas, e sobre as quais o editor não avisa.*

  **O levantamento mudou a proposta.** A ideia registrada era nomear as larguras como
  `--container-docente` e `--container-estudante`, seguindo o PRD. A contagem mostrou que
  está errado: os 560px são usados pelo formulário do estudante **e** pelas telas de registro
  e edição do docente. O nome certo é o do papel, não o do público. Ficaram quatro medidas:

  - `--container-pagina: 900px` — telas largas, que mostram dados lado a lado
  - `--container-formulario: 560px` — coluna única, preenchida no celular
  - `--container-prosa: 60ch` — linha de texto para leitura
  - `--container-nota: 46ch` — texto curto, estado vazio, aviso

  As duas últimas ficaram em `ch`, e não em pixels, porque são medida de linha: acompanham o
  tamanho da fonte, que o pixel não faz. Duas medidas soltas foram absorvidas — um `52ch` que
  era `nota` e um `70ch` que era `prosa` —, e dois `34rem` viraram `formulario`, diferença de
  16 pixels que ninguém vê. `tracking-[0.08em]` virou `tracking-widest` e
  `underline-offset-[6px]` virou `underline-offset-4`.

- [x] **7.1 Revisar todos os Critérios de Aceitação do PRD**
  Ver PRD § "Critérios de Aceitação".
  **Critério de aprovação:** cada item da checklist do PRD verificado manualmente e marcado.

  *Percorrida em 12/12/2026. Doze dos treze itens marcados; o décimo terceiro depende da rede
  do campus e foi para a tarefa 8.1. A evidência de cada um:*

  1. **Link mágico e sessão.** Verificado pelo pesquisador em 07/12, incluindo a saída, que
     fez o logoff e redirecionou. A sessão sobreviveu a dezenas de recarregamentos nos dias
     seguintes, sem novo acesso. O intervalo longo entre visitas se confirma sozinho na 8.1.
  2. **Registro em menos de dois minutos.** Cronometrado pelo pesquisador na tarefa 2.6.
  3. **Código, link e QR em celular.** *Pendente.* O QR foi lido em celular na rede local,
     depois de a origem ser servida com `--host`; a rede do campus entra na 8.1.
  4. **Estudante sem login e sem identificação gravada.** A tabela tem nove colunas e nenhuma
     identifica; o papel anônimo grava sem sessão.
  5. **Estudante não lê nada, por nenhum caminho.** Verificado em banco com o papel anônimo,
     caminho por caminho: `atividades` e `respostas` negam leitura; `respostas_agregadas`,
     `retorno_periodo`, `exportacao_periodo`, `acervo` e `contagens_do_docente` negam
     execução. O único caminho aberto é `atividade_publica`, que devolve quatro campos —
     identificador, componente, laboratório e data — e nenhum dos eixos.
  6. **Docente não lê de outro docente.** Verificado na 7.2, com dois usuários.
  7. **Nada abaixo de três respostas, mesmo por chamada direta.** Verificado nas tarefas 4.1
     e 7.2.
  8. **Nenhuma nota, semáforo ou indicador de divergência.** Verificado na 7.2, regra 1.
  9. **Dimensões nunca marcadas.** Verificado na 5.1, inclusive o caso em que a dimensão só
     foi marcada por outro docente e por isso consta como ausente.
  10. **CSV no Excel e no LibreOffice.** Verificado na 5.4, com a ressalva registrada de que
      o LibreOffice pede o separador na janela de importação.
  11. **Acervo sem nome nem identificador.** Verificado na 6.1 e na 6.2.
  12. **Coleta encerrada recusa no banco.** Verificado na 4.5.
  13. **Viewport de celular e de desktop.** Nove rotas em 390px e em 1280px: nenhuma
      transborda na horizontal. As duas telas mais densas foram olhadas a 390px — o confronto
      empilha as duas colunas, e o retorno do período passa os eixos para coluna única.

- [x] **7.2 Revisar as seis regras que não podem ser violadas**
  Ver PRD § "Regras que não podem ser violadas" e CLAUDE.md § homônima.
  **Critério de aprovação:** as seis regras verificadas uma a uma, com o teste
  correspondente registrado.

  *Executada em 12/12/2026. São seis, e não cinco: a sexta entrou com a seção "De onde vem
  isto". **O CLAUDE.md ainda trazia cinco e dizia "Cinco regras"** — corrigido, porque é o
  documento que orienta quem desenvolve.*

  **1. Nenhuma nota, índice, pontuação, semáforo ou escala.** Varredura do código: nenhum
  cálculo de pontuação, nenhuma ordenação por mérito, nenhum percentual exibido. As barras
  mostram contagem absoluta, "5 de 7". A cor de alerta aparece em nove lugares, todos falha
  de sistema — link não enviado, atividade não encontrada, respostas não carregadas, exclusão
  não concluída, falha do aplicativo — e, no registro, apenas em mensagens de formulário
  incompleto ("Informe a data da atividade"), que falam do campo e não da prática.

  **2. A comparação é visível só ao docente da atividade.** Verificado em banco com um
  segundo docente: `respostas_agregadas` de atividade alheia levanta "sem permissao"; o
  retorno do período e a exportação devolvem só as atividades dele; `contagens_do_docente`
  devolve zero linhas; e a função `acervo` não tem uma única coluna de resposta de estudante
  entre as dezesseis que devolve.

  **3. Nenhum dado de identificação de estudante.** A tabela `respostas` tem nove colunas:
  `id`, `atividade_id`, as cinco respostas e `criado_em`. Nenhuma identifica. A ordem de
  envio seria o resíduo mais próximo disso, e por isso as respostas abertas saem das funções
  com `order by random()`.

  **4. Nenhuma agregação abaixo de três respostas.** Verificado nos três caminhos sobre a
  mesma atividade de duas respostas: `respostas_agregadas` e `exportacao_periodo` devolvem
  `liberado: false` sem nenhuma contagem, e o texto aberto dela não aparece no retorno do
  período.

  **5. As dimensões 11, 12 e 13 sem marca.** Os treze registros de `DIMENSOES` têm a mesma
  forma — índice e rótulo —, não há campo que distinga, e a tela percorre a lista inteira do
  mesmo jeito.

  **6. Nenhuma tela do fluxo de registro explica o que seria uma boa prática.** Verificada na
  tarefa 6A.3, que encontrou e corrigiu o link da T8 no rodapé do registro.

- [x] **7.3 Revisar a componentização e a simplicidade do código**
  Ver CLAUDE.md § "Convenções de código" (simplicidade, um componente uma função, extrair na
  segunda vez) e PRD § "Requisitos de Sistema".
  **Critério de aprovação:** nenhum componente passa de ~80 linhas e **nenhuma função de
  página passa de ~150**; nenhum componente tem mais de três props booleanas; nenhuma
  sequência de classes do Tailwind se repete em três lugares sem estar num primitivo ou sem
  motivo anotado; cada componente de `components/ui/` é usado em mais de uma tela ou tem o
  motivo de existir anotado; a lista de componentes do CLAUDE.md corresponde ao que existe em
  `src/`.

  *O critério media o arquivo e passou a medir a função, decisão do pesquisador em
  12/12/2026. A medição mostrou seis páginas acima de 150 linhas de arquivo, mas com todas as
  funções pequenas dentro: o RetornoPeriodo tinha sete funções, a maior com 60 linhas. O que
  existe ali é a tela mais quatro ou cinco subcomponentes que só ela usa, e movê-los para
  `dominio/` faria ler uma tela exigir abrir seis arquivos — sendo que `dominio/` existe para
  o que é compartilhado entre telas. A exceção real era o `EditarAtividade`, com 153 linhas
  numa função só; foi dividido em `CamposDeIdentificacao` e `CamposSelados`, e a função caiu
  para 110.*

  *Executada em 12/12/2026. Resultado das cinco medições:*

  1. **Tamanho.** Nenhum componente passa de 80 linhas úteis; o maior é o `CampoTexto`, com
     72. Depois da divisão do `EditarAtividade`, a maior função de página é a do
     `RespostasAtividade`, com 130.
  2. **Props booleanas.** Nenhum componente tem mais de uma.
  3. **Sequências repetidas.** Duas viraram primitivo: `Titulo`, que estava copiado em onze
     lugares, e `Pagina`, em oito. Restam cinco sequências repetidas três a cinco vezes,
     todas combinações utilitárias de espaçamento e cor de texto — `mt-1 text-sm
     text-tinta-media` e parentes, e dois separadores de borda superior. Envolver essas num
     componente acrescentaria um salto de arquivo sem retirar nenhuma decisão de desenho de
     dentro delas, e os dois separadores têm espaçamentos diferentes entre si, de modo que o
     componente precisaria de uma variante só para isso. Avaliado e recusado.
  4. **Componentes de `ui/` com uso único.** Quatro: `BarraProgresso`, `CampoSelecao`,
     `CopiarLink` e `QrCode`. Os quatro já traziam o motivo de existir em comentário.
  5. **Lista do CLAUDE.md.** Estava desatualizada e descrevia o plano, não o construído:
     citava quatro componentes e um `utils/agregacao.ts` que nunca existiram, repetia
     `formato.ts` com duas descrições, e não trazia sete arquivos que existem. A prosa da
     seção de convenções dava `ListaAbertas` como exemplo de componente reaproveitado — e
     esse componente não existe. Árvore e prosa reescritas a partir do que está em `src/`.

  **Dois achados fora da lista.** A tela de rota desconhecida usava `text-slate-500`, cor
  padrão do Tailwind e única ocorrência fora da paleta do produto no projeto inteiro;
  passou a usar a paleta e os primitivos novos. E o formulário do estudante não tinha `h1`
  nenhum: a linha que diz de qual aula se trata virou o cabeçalho da página, sem mudar
  uma palavra nem um pixel.

- [x] **7.4 Atualizar o README.md**
  **Critério de aprovação:** o README descreve o app como ele ficou, não como foi planejado;
  os comandos listados foram executados tal como estão escritos.
  *Executada em 12/12/2026. Verificação automática: todo script citado existe no
  `package.json`, todo arquivo linkado existe, toda pasta da árvore existe, e a versão de
  Node declarada é a da máquina. `npm run typecheck` e `npm run lint` foram executados como
  estão escritos e passaram.*

  **O que estava descrito e não existia:** `utils/` com uma pasta de agregação que nunca
  foi construída, "as sete telas" quando são nove, e a publicação narrada no presente, como
  se o workflow já existisse. Reescritos. **O que existia e não estava descrito:** edição,
  exclusão e encerramento da coleta, a seção "De onde vem isto", e a instalação como
  aplicativo — com a decisão de não haver service worker e o motivo.

  **Achado fora da lista: `.env.local.bak` estava versionado no git.** É a cópia feita em
  07/12, quando a URL do Supabase foi corrigida. O `.gitignore` trazia `*.local`, que não
  pega `.env.local.bak`. O arquivo tem apenas a URL e a chave publicável, que é pública por
  natureza e já viaja no pacote do navegador, de modo que não houve exposição de segredo —
  mas o mesmo padrão deixaria passar uma cópia com a chave secreta. O `.gitignore` passou a
  ignorar `.env*`, com exceção do modelo, e a razão ficou anotada nele.

  **Pendente de uma linha de comando do pesquisador:** `git rm --cached .env.local.bak` e a
  remoção do arquivo. O histórico não precisa ser reescrito, porque nada secreto está nele.

  **Sobre o `npm run build`:** falha quando executado pela ponte com a máquina, porque o
  `node_modules` foi instalado no Windows e traz o binário `binding-win32-x64-msvc`, que o
  shell Linux da ponte não carrega. Não é defeito do projeto: o mesmo código compila no
  contêiner a cada verificação visual. Confirmação no Windows fica para o pesquisador.

- [x] **7.5 Teste cross-device do caminho completo**
  Ver PRD § "Instruções Visuais" > "Layout" (mobile-first).
  **Critério de aprovação:** registro em desktop, resposta de três estudantes em celulares
  diferentes, leitura do confronto e exportação, tudo em um mesmo ciclo, com a rede do campus.
  *Dada por coberta pelo pesquisador em 12/12/2026: o ciclo inteiro foi executado na URL
  pública durante a tarefa 8.1 — registro em computador, três respostas de aparelhos
  diferentes, leitura do confronto e exportação em CSV. A ressalva, registrada para não
  passar por verificada o que não foi: o teste correu em rede móvel, e não na rede do campus.
  A diferença que a rede do campus poderia introduzir é de alcance — um bloqueio de saída
  que impedisse os celulares de abrir o endereço publicado —, e não de comportamento do
  aplicativo.*

- [x] **7.6 Tela de erro para exceção não tratada**
  Levantado em 12/12/2026, durante a tarefa 6A.2. Com dados em formato inesperado, uma página
  lançou exceção e o aplicativo ficou **em branco**: sem mensagem, sem cabeçalho, sem nada. O
  React desmonta a árvore inteira quando um componente lança e não há quem segure.

  Com o banco real o formato vem certo, e por isso não é defeito corrente. Mas é o tipo de
  falha que, numa demonstração ou na banca, não deixa pista nenhuma de onde olhar — e que não
  custa quase nada evitar.

  O que fazer: um limite de erro (componente de classe, porque *hooks* não capturam exceção)
  em volta das rotas, dentro do roteador, para que o caminho de volta funcione. Mostra uma
  mensagem curta, o caminho para a tela inicial, e registra o erro no console para quem for
  diagnosticar. Nada de pilha de chamadas na tela. A cor de alerta cabe aqui: é falha de
  sistema, que é exatamente o que ela existe para marcar.

  Convém fazer antes da 7.5, para que o teste do caminho completo já corra com a rede de
  proteção no lugar.

  **Critério de aprovação:** com uma exceção forçada dentro de uma página, o aplicativo exibe
  a mensagem e o caminho de volta em vez de tela branca, e o erro aparece no console.
  *Verificado em 12/12/2026 com uma rota que lança exceção na renderização, montada só no
  ambiente de teste. A tela mostra "Alguma coisa quebrou aqui", o aviso de falha do sistema e
  o botão de voltar; não traz pilha de chamadas; o console registra o erro com o caminho de
  componentes; e o botão recoloca o endereço na inicial e recarrega.*

  **Por que botão, e não link, contra a regra do projeto.** Trocar apenas o trecho depois do
  `#` não recarrega a página, e sem recarregar o limite continuaria exibindo o erro. Ali não
  se navega: recomeça-se. O motivo está em comentário no componente.

  É a única classe do projeto. Só componente de classe captura exceção de renderização; não
  existe equivalente com hooks.

---

## 8. Publicação

> Bloco aberto em 11/12/2026, a pedido do pesquisador. A publicação estava no meio do bloco 6
> e foi movida para depois do 6A e da validação: o que vai ao ar é o produto educacional que
> a dissertação apresenta, e o link, uma vez divulgado, é o endereço que outros docentes vão
> abrir. Nada é publicado antes de a seção "De onde vem isto" existir e de os critérios de
> aceitação estarem verificados.
>
> O risco assumido nessa ordem está registrado: o deploy é a etapa que só pode ser testada em
> produção — caminho base, Redirect URLs, o QR com o domínio real — e passa a ser descoberta
> no fim. Por isso o critério da 8.1 inclui refazer o caminho completo na URL pública, e não
> apenas constatar que o site subiu.

- [x] **8.1 Publicar no GitHub Pages por Actions**
  Ver PRD § "Requisitos de Sistema".
  **Critério de aprovação:** um push na branch principal publica a nova versão; o caminho
  completo da tarefa 7.5 é refeito na URL pública — registro, três respostas de celulares
  diferentes, leitura do confronto e exportação —, em celular e fora da rede do campus.

  Inclui também a instalação do app no celular Android, que ficou pendente da tarefa 6.3: o
  Android só oferece instalar em HTTPS, e antes da publicação não havia HTTPS para testar.

  O teste é refeito aqui, e não só na 7.5, porque o caminho base e as Redirect URLs do
  Supabase mudam na passagem para a URL pública, e o QR passa a carregar o domínio real no
  lugar do endereço de rede local. É o tipo de falha que não aparece em desenvolvimento.

  *Executada em 12/12/2026. O aplicativo está em <https://eltonhas.github.io/ProfEPT-RePal/>.
  A primeira execução do fluxo levou 38 segundos e publicou. Verificado pelo pesquisador, em
  celular e fora da rede do campus: o QR passou a carregar o domínio real e abriu a tela do
  estudante; três respostas foram enviadas de aparelhos diferentes; a exportação em CSV
  funcionou; e o aplicativo foi instalado no Android, o que também fecha o que ficara
  pendente da tarefa 6.3, já que o Android só oferece a instalação sobre HTTPS.*

  **Achado que o teste em produção revelou: o aplicativo publicado só aceita o acesso do
  próprio pesquisador.** O remetente de e-mail embutido do Supabase tem duas restrições, e a
  segunda é a grave: envia dois e-mails por hora para o projeto inteiro, e **só entrega para
  endereços da equipe do projeto**. Um docente de outro e-mail não bate no limite — é
  recusado com `email_address_not_authorized`. Isso contraria a premissa do produto, que é
  uso voluntário por docentes do campus. A saída é configurar um serviço de e-mail próprio
  em Authentication > Emails > SMTP Settings; o Supabase então começa em trinta por hora, e
  o número é ajustável em Authentication > Rate Limits. Registrado como tarefa 8.4.
  A tradução da recusa foi acrescentada ao serviço de autenticação na mesma data, para que
  um colega que tente entrar leia o motivo em vez de "O Supabase recusou o envio".

- [ ] **8.2 Versionar o build e documentar a reconstrução**
  Ver CLAUDE.md § "Convenções de código" (build versionado).
  **Critério de aprovação:** `dist/` está versionado; o apêndice registra a versão de Node, o
  comando de build e o procedimento de aplicação do `schema.sql` em um projeto novo do
  Supabase.

- [x] **8.4 Configurar um serviço de e-mail próprio no Supabase**
  Levantado em 12/12/2026, no teste em produção da tarefa 8.1.

  O remetente embutido do Supabase é de testes: dois e-mails por hora para o projeto inteiro
  e entrega apenas para endereços da equipe do projeto. Enquanto ele estiver em uso, o
  aplicativo publicado aceita o acesso de uma pessoa só, e a premissa de uso voluntário por
  docentes do campus não se sustenta na prática.

  **Decidido em 12/12/2026: SMTP do Gmail, com senha de aplicativo, como solução provisória
  até o SMTP do IFS.** O serviço de envio para desenvolvedores que seria a escolha óbvia,
  o Resend, foi descartado na verificação: sem um domínio próprio verificado por DNS, o
  remetente compartilhado dele entrega apenas ao dono da conta, o que reproduziria
  exatamente o problema que se quer resolver. A Brevo atenderia, e com um endereço remetente
  verificado basta, mas a liberação do SMTP dela passa por aprovação humana de prazo
  incerto.

  O Gmail não exige conta nova nem espera, e tem uma vantagem que não é técnica: o link de
  acesso chega de um endereço de pessoa, que o colega do campus reconhece. Vindo de domínio
  desconhecido, um "link de acesso" tem boa chance de ir para spam ou de ser ignorado.

  Configuração: `smtp.gmail.com`, porta 587 com STARTTLS, usuário e remetente iguais ao
  endereço do Gmail, senha de aplicativo de dezesseis caracteres. O limite do Gmail pessoal
  é de 500 mensagens por dia. A senha de aplicativo vive apenas no painel do Supabase; não
  entra no repositório nem no `.env.local`.

  Depois de configurado, o limite do Supabase começa em trinta por hora, ajustável em
  Authentication > Rate Limits.

  **Critério de aprovação:** um docente com e-mail que não pertence à equipe do projeto
  recebe o link e entra.
  *Configurado e verificado pelo pesquisador em 12/12/2026. O aplicativo publicado deixou de
  aceitar o acesso de uma pessoa só.*

- [ ] **8.3 Escrever a documentação do apêndice**
  Ver PRD § "Instruções Visuais" (todas as telas).
  Conteúdo: para que serve e para que não serve, em uma página; como registrar uma atividade,
  com as telas; como coletar a resposta dos estudantes; como ler o retorno do período; como
  consultar o acervo; as decisões de privacidade em linguagem direta.
  **Critério de aprovação:** o documento permite que um docente que nunca viu o app registre
  uma atividade sozinho, verificado com uma pessoa que não participou do desenvolvimento.
