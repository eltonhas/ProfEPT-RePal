# PRD - RePAL

## Visão Geral

O RePAL (Registro Pedagógico de Atividades Laboratoriais) é uma aplicação web feita em Vite + React + TypeScript, com Tailwind CSS e Supabase. Ele permite que o docente registre a **configuração pedagógica** de cada atividade laboratorial, que os estudantes respondam cinco perguntas sobre a mesma atividade, e que o acúmulo desses registros seja devolvido ao docente ao fim do período e guardado como acervo do campus.

A função principal do produto é memória institucional. A autoavaliação docente é consequência do acúmulo, e não objetivo declarado.

O fluxo do usuário é:
- o docente entra por link mágico enviado ao e-mail;
- registra a atividade em quatro blocos de opções fechadas, em menos de dois minutos;
- o app gera um código, um link e um QR para a turma;
- os estudantes abrem o link no celular, sem login, e respondem cinco perguntas em menos de um minuto;
- o docente vê as respostas agregadas ao lado do que ele mesmo registrou;
- ao fim do período, lê o retorno acumulado e exporta em planilha;
- o acervo das atividades fica consultável por qualquer docente.

O produto é o produto educacional de uma dissertação do ProfEPT, e cada requisito deriva de um achado da pesquisa. A seção "Origem dos requisitos na pesquisa", ao final deste documento, registra essa correspondência.

## Objetivos do Produto

- registrar a configuração pedagógica da atividade, e não apenas a sua realização;
- tornar visíveis as dimensões formativas acessadas e, principalmente, as não acessadas;
- não acrescentar trabalho administrativo ao docente, com registro em menos de dois minutos;
- ser dialógico e não avaliativo em sentido classificatório, sem nota, índice, pontuação ou sinalização de certo e errado;
- tornar transferíveis as práticas que já existem, convertendo em acervo o que hoje depende da permanência de cada professor.

## Requisitos Funcionais

1. Autenticação do docente
   - Entrada por link mágico enviado ao e-mail, sem senha.
   - A sessão persiste entre visitas no mesmo navegador.
   - Apenas o docente autentica. O estudante nunca faz login.

2. Registro da atividade
   - Formulário em quatro passos, com barra de progresso, usando opções de escolha única e marcação múltipla. Nenhum campo de texto obrigatório.
   - **Bloco A, identificação:** componente curricular, curso, laboratório, data, número de estudantes presentes.
   - **Bloco B, os cinco eixos:**
     - *Eixo 1, objeto do conhecimento:* quem definiu o que a prática ia investigar ou verificar (`docente` / `estudantes`); o resultado do processo estava garantido de antemão (`sim` / `não` / `em parte`).
     - *Eixo 2, temporalidade:* o que definiu até onde o processo foi feito no tempo da aula (`o próprio processo` / `o horário: ajustei o recorte para caber` / `nada: o processo já cabia no tempo`).
     - *Eixo 3, organização do espaço:* a configuração física do laboratório permitiu o processo previsto (`permitiu` / `exigiu adaptação` / `impediu parte`); foi possível circular e acompanhar as bancadas (`sim` / `não`).
     - *Eixo 4, posição dos sujeitos:* como atuei durante a atividade (`acompanhando as bancadas, de perto` / `de um ponto fixo, conduzindo toda a turma` / `alternei entre os dois`); houve roteiro (`elaborado por mim` / `construído com os estudantes` / `sem roteiro`); o material foi preparado por quem (`por mim ou pelo técnico, antes` / `pelos estudantes, na aula`); os estudantes trabalharam em grupos (`sim` / `não`).
     - *Eixo 5, critério de validação:* houve resultado fora do esperado (`sim` / `não`); se houve, como foi tratado (`discutido como informação` / `refizemos até obter o esperado` / `registramos o resultado esperado` / `não houve tempo de tratar`); houve discussão coletiva dos resultados (`sim` / `em parte` / `não`).
   - **Regra de redação dos enunciados dos eixos.** Cada pergunta se sustenta sozinha, sem depender do título do eixo que está acima dela: quem rola a tela rápido lê a pergunta e não o título. Por isso o enunciado nomeia o que está em jogo — o tempo da aula, a configuração do laboratório — mesmo quando isso repete o nome do eixo. Os enunciados também evitam supor a prática investigativa: "investigar ou verificar" admite a prática de comprovação sem julgá-la, e é a forma majoritária no corpus da pesquisa.
   - **Bloco C, relação com a escala industrial:** a diferença entre o que foi feito e a escala industrial foi conversada com a turma (`sim, conversamos sobre o que muda na indústria` / `não chegamos a conversar sobre isso` / `não se aplica: esta prática não corresponde a um processo industrial`). O enunciado pergunta pela conversa, e não pela adaptação em si: a pesquisa mostrou que a adaptação de escala quase sempre existe, e o que varia é se a turma ficou sabendo que o que fez ali acontece diferente na indústria.
   - **Bloco D, dimensões formativas pretendidas:** marcação múltipla sobre a lista de treze dimensões definida em "Detalhes Técnicos".
   - Campo opcional de texto livre para resumir o roteiro ou o que foi pedido aos estudantes.
   - O campo de tratamento do desvio só é exibido e só é obrigatório quando houve resultado fora do esperado.

3. Edição e exclusão da atividade
   - **O docente pode excluir qualquer atividade sua, a qualquer momento.** A razão é a natureza do instrumento: o RePAL é de uso voluntário, e não sistema de avaliação. Docente que não controla o próprio registro registra com cautela, ou não registra — e a confiança é a condição de o dado ser honesto. O custo é conhecido e aceito: o registro que alguém mais quer apagar costuma ser o mais revelador, e o acervo do campus passa a ser o que cada um aceita mostrar. **Esta escolha é objeto de discussão no capítulo do produto educacional, e não detalhe de implementação.**
   - A exclusão apaga junto as respostas da turma, por cascata. A confirmação informa quantas são, porque essas respostas não são só do docente: foram dadas voluntariamente por pessoas que não têm como recuperá-las. Não há exclusão disfarçada: a linha sai do banco, e não é marcada como apagada.
   - **A configuração pedagógica fica selada assim que a primeira resposta chega.** O registro do docente é um dos lados de um confronto: se pudesse mudar depois de ver o que a turma relatou, daria para aproximar ou afastar os dois lados, mesmo sem intenção, e a tela T5 perderia o sentido.
   - Continuam editáveis a qualquer momento: componente, curso, laboratório, data, estudantes presentes e resumo do roteiro. A identificação não entra no confronto, e um erro no número de presentes distorce a taxa de resposta. Ficam selados os cinco eixos, a escala industrial e as dimensões formativas. O estado da coleta não se edita por aqui: encerra-se pelo seu próprio botão, e não reabre.
   - **Reexaminado em 12/12/2026, e mantido.** A pergunta era se a edição deveria ser bloqueada depois de a coleta ser encerrada. Três constatações resolveram: a configuração já está selada pela primeira resposta, de modo que o encerramento não acrescentaria selo nenhum; a edição não consegue reabrir a coleta, porque o campo que a controla não vai no que ela grava; e o que sobra editável é a identificação, que não entra no confronto. Bloquear a edição depois do encerramento protegeria da coisa errada, já que apagar o registro inteiro continua liberado a qualquer momento. **O custo assumido:** o número de presentes é o denominador da taxa de resposta e segue editável, de modo que a taxa pode ser alterada depois de as respostas chegarem. É o reverso exato da razão de ele ser editável — corrigir um número errado que distorceria a taxa —, e a taxa só é exibida ao próprio docente.
   - A regra da selagem é aplicada por gatilho no banco, e não pela interface, pelo mesmo motivo das políticas de acesso: o que protege o dado não pode depender da tela.

4. Geração do acesso dos estudantes
   - Ao salvar a atividade, o app gera um código de oito caracteres alfanuméricos maiúsculos, único.
   - Exibe o código, o link completo e um QR, com botão de copiar o link.
   - O link usa hash routing, no formato `.../#/r/ABC12345`.

5. Formulário dos estudantes
   - Acessível sem login, apenas pelo código na URL.
   - Exibe componente, laboratório e data da atividade, para o estudante confirmar que é a aula certa. **Nunca exibe o que o docente registrou.**
   - **Abre com a garantia de anonimato, em texto visível antes da primeira pergunta:** as respostas são anônimas e o docente vê só o conjunto da turma, nunca uma resposta individual. O limite de três respostas não é mencionado ao estudante: ele continua valendo no banco, mas dizê-lo transformaria uma promessa absoluta numa condição a interpretar, e faria o estudante pensar no que aconteceria abaixo do limite. Sem essa garantia à vista, parte das respostas vem domesticada e a tela T5 confronta o registro do docente com um eco dele mesmo.
   - Cinco perguntas em uma única tela. Os enunciados abaixo são finais: foram fechados em 07/12/2026 e cada um responde a um achado da pesquisa. Alterá-los exige rever a correspondência registrada em "Origem dos requisitos na pesquisa".
     1. **Nesta prática, quem decidiu como fazer?** (`segui um roteiro pronto` / `decidi algumas coisas junto com o grupo` / `a turma montou o procedimento` / `não sei dizer`)
     2. **Depois de obter os resultados, o que a turma fez com eles?** (`comparamos com o esperado e discutimos` / `anotamos e entregamos o relatório` / `a aula acabou antes disso` / `não lembro`)
     3. **Além do procedimento em si, vocês chegaram a falar sobre alguma destas coisas?** — marcação múltipla (`resíduo e desperdício` / `qualidade do produto e quem consome` / `quem faz esse trabalho e em que condições` / `custo e preço` / `não apareceu nenhuma delas`, esta última exclusiva das demais)
     4. **Se algum resultado saiu diferente do esperado, o que a turma fez?** (`procuramos entender por que deu diferente` / `repetimos até chegar ao resultado previsto` / `registramos o valor de referência` / `não saiu nada diferente` / `não lembro`)
     5. **Se você fosse explicar a alguém para que serviu esta prática, o que diria?** (aberta, opcional)
   - **Três regras de redação que valem para qualquer revisão futura destes enunciados:**
     - *Nenhum enunciado pergunta o que o professor fez ou deixou de fazer.* Pergunta-se o que a turma fez. Perguntar pelo professor transforma a resposta em denúncia, e o estudante responde o que acha seguro.
     - *Nenhuma opção descreve uma irregularidade.* A pergunta 4 registra se o resultado estava decidido de antemão, mas pela expressão corrente de laboratório, "registramos o valor de referência", e não por uma formulação que o estudante leia como confissão. A opção mais reveladora é justamente a que ninguém marca se parecer acusação.
     - *A régua das perguntas é baixa de propósito.* "Chegaram a falar" admite desde o comentário de passagem até a discussão organizada. Palavra que sugira atividade estruturada, como "discussão", faria o estudante responder não quando o assunto apareceu de raspão — e a pergunta 3 existe justamente para detectar se ele apareceu de algum jeito. Medir mais silêncio do que existe inverteria o achado que ela investiga.
     - *Toda pergunta fechada tem saída para quem não lembra.* Resposta falsa é pior que ausência de resposta.
   - Nenhuma pergunta sobre satisfação, sobre avaliar a aula ou sobre avaliar o professor.
   - Nenhum dado de identificação é coletado, em nenhum momento.
   - Após o envio, marca no `localStorage` do aparelho que aquela atividade já foi respondida, e exibe aviso em caso de reenvio. A marca é dissuasória, não impeditiva.
   - Código inválido, inexistente ou de coleta encerrada exibe estado de "não encontrado", sem detalhar a causa.

6. Respostas e confronto
   - Tela que exibe, lado a lado, o que o docente registrou e o que os estudantes relataram.
   - Exibe a taxa de resposta, calculada sobre o número de estudantes presentes informado no registro.
   - **As respostas só são exibidas a partir de três respostas recebidas.** Abaixo disso, a tela informa que aguarda mais respostas e não exibe nenhum dado. A regra é aplicada no banco, não na interface.
   - A tela não emite juízo: nenhuma cor de alerta, nenhum ícone de atenção, nenhum indicador de divergência, nenhum percentual de acerto.
   - As respostas abertas à pergunta 5 aparecem na íntegra, sem identificação e em ordem aleatória.

7. Retorno do período
   - Distribuição das respostas de cada eixo nas atividades do período.
   - Dimensões formativas marcadas, com contagem.
   - **Lista das dimensões nunca marcadas em nenhuma atividade do período.**
   - Comparação entre o número de atividades em que o docente previu discussão coletiva e o número em que os estudantes relataram que houve.
   - Respostas abertas dos estudantes à pergunta 5, agregadas.

8. Exportação
   - Exporta as atividades do período e as respostas agregadas em CSV, legível por Excel e por LibreOffice.
   - A exportação não inclui nenhum dado que permita identificar estudante.

9. Acervo
   - Consulta das atividades registradas por qualquer docente autenticado.
   - Filtros por laboratório, componente curricular e dimensão formativa.
   - **Não exibe o nome nem o identificador do docente que conduziu a atividade.**
   - Exibe a configuração pedagógica e o resumo do roteiro.

10. Encerramento da coleta
   - O docente pode encerrar a coleta de respostas de uma atividade.
   - Coleta encerrada recusa novas respostas no banco, e não apenas na interface.

## Requisitos de Sistema

- Frontend em Vite + React + TypeScript.
- Tailwind CSS para estilos. Sem biblioteca de componentes.
- Supabase para autenticação, banco de dados PostgreSQL e políticas de acesso por linha.
- React Router com **hash routing**, exigido pela hospedagem em GitHub Pages, que não reescreve rotas de SPA.
- Sem biblioteca de gráficos. As distribuições do retorno do período são barras em `div` com CSS.
- Hospedagem em GitHub Pages, publicada por GitHub Actions.
- Manifesto PWA, para instalação em celular e em desktop, como etapa final. **Sem service
  worker e sem uso offline**, por decisão de 11/12/2026. Duas razões. A primeira é que o
  Chromium deixou de exigir service worker para instalar (versão 108 no Android, 112 no
  desktop), de modo que ele não é mais o preço da instalação. A segunda é que o offline
  cobriria só metade do caminho: a coleta com a turma não funciona sem rede de jeito nenhum,
  porque o QR leva os estudantes a um endereço que os celulares deles precisam alcançar. Um
  registro que não pode ser respondido naquele momento pode ser feito depois, da sala dos
  professores. Em troca, o offline custaria uma fila local, uma tela de pendência e o
  tratamento do envio que falha mais tarde — e um cache de aplicação traz o risco de servir
  uma versão velha depois de uma publicação, que é o pior defeito possível num produto que
  vai ser atualizado.
- Arquivo separado para toda a lógica de acesso ao Supabase. O projeto não deve chamar o cliente do Supabase fora dessas funções.
- Tratamento de estados de UI: vazio, carregando, sucesso, erro e aguardando respostas.
- Compatibilidade com navegadores modernos, incluindo navegadores de celular, que é onde o formulário dos estudantes roda.
- **Simplicidade como requisito, não como preferência.** O código precisa ser simples, de
  leitura direta e manutenção viável por outra pessoa. Entre duas soluções equivalentes,
  adota-se a mais legível. Esta exigência vem da condição de produto educacional: o
  aplicativo precisa continuar manutenível depois do mestrado, por quem não participou da
  escrita.
- **Aplicação componentizada.** A interface é construída por componentes com
  responsabilidade única — cada componente faz uma coisa, tem nome que a descreve e pode
  ser reaproveitado em outras telas. Nenhuma tela concentra marcação repetida que já exista
  em outra.
- Organização de pastas em:
  - `README.md` na raiz, com apresentação, instalação, execução e publicação do projeto;
  - `services/` para acesso ao Supabase;
  - `utils/` para helpers de formatação, agregação e exportação;
  - `types/` para definições TypeScript dos modelos de dados;
  - `data/` para as listas de opções e de dimensões;
  - `components/ui/` para os componentes primitivos, sem conhecimento do domínio;
  - `components/dominio/` para os componentes que conhecem os conceitos do RePAL;
  - `pages/` para as telas.

## Detalhes Técnicos

### Modelo de dados

**Tabela `atividades`**

| Campo | Tipo | Observação |
|---|---|---|
| `id` | uuid | chave primária |
| `docente_id` | uuid | referência a `auth.users` |
| `componente` | text | |
| `curso` | text | |
| `laboratorio` | text | |
| `data` | date | |
| `n_estudantes` | int | base do cálculo da taxa de resposta |
| `e1_pergunta` | text | `docente` / `estudantes` |
| `e1_garantido` | text | `sim` / `nao` / `em_parte` |
| `e2_recorte` | text | `processo` / `horario` / `caberia` |
| `e3_configuracao` | text | `permitiu` / `adaptacao` / `impediu` |
| `e3_supervisao` | boolean | |
| `e4_atuacao` | text | `bancadas` / `ponto` / `ambos` |
| `e4_roteiro` | text | `docente` / `conjunto` / `sem` |
| `e4_material` | text | `antes` / `estudantes` |
| `e4_grupos` | boolean | |
| `e5_desvio` | boolean | |
| `e5_tratamento` | text | nulo quando não houve desvio |
| `e5_discussao` | text | `sim` / `em_parte` / `nao` |
| `escala_industrial` | text | `explicitada` / `nao_tratada` / `nao_aplica` |
| `dimensoes` | smallint[] | índices de 1 a 13 |
| `roteiro_resumo` | text | opcional |
| `codigo_acesso` | text | oito caracteres, único |
| `respostas_abertas` | boolean | padrão verdadeiro |
| `criado_em` | timestamptz | |

**Tabela `respostas`**

| Campo | Tipo | Observação |
|---|---|---|
| `id` | uuid | chave primária |
| `atividade_id` | uuid | referência a `atividades` |
| `q1_decisao` | text | `roteiro_pronto` / `decidi_com_grupo` / `turma_montou` / `nao_sei` |
| `q2_resultados` | text | `comparamos` / `entregamos` / `aula_acabou` / `nao_lembro` |
| `q3_conversa` | text[] | subconjunto de `residuo` / `qualidade` / `quem_trabalha` / `custo` |
| `q3_nenhuma` | boolean | "não apareceu nenhuma delas"; exclusiva de `q3_conversa`, garantido por restrição no banco |
| `q4_desvio` | text | `entender` / `repetimos` / `valor_referencia` / `nada_diferente` / `nao_lembro` |
| `q5_para_que` | text | aberta, opcional, até 1000 caracteres |
| `criado_em` | timestamptz | |

Esta tabela não tem e não deve ganhar nenhum campo de identificação do estudante: sem nome, sem matrícula, sem e-mail, sem IP, sem identificador de dispositivo.

### As treze dimensões formativas

Armazenadas como índices. A lista vive em `data/dimensoes.ts`.

| Índice | Dimensão |
|---|---|
| 1 | Trabalho em equipe e divisão de tarefas |
| 2 | Autonomia e decisão diante do imprevisto |
| 3 | Senso crítico na leitura dos resultados |
| 4 | Responsabilidade, ética e organização |
| 5 | Normas de segurança e postura no ambiente |
| 6 | Formulação de hipóteses pelos estudantes |
| 7 | Comunicação dos resultados aos colegas |
| 8 | Descarte de resíduos e uso consciente de insumos |
| 9 | Qualidade do produto e saúde de quem consome |
| 10 | Custos e viabilidade econômica da produção |
| 11 | Saúde e segurança de quem realiza o trabalho |
| 12 | Organização do trabalho na cadeia produtiva da região |
| 13 | Condições de trabalho e direitos de quem trabalha na área |

As dimensões 11, 12 e 13 entram na lista porque o corpus da pesquisa praticamente não as registra. **Elas devem aparecer na interface sem qualquer marca que as distinga das dez primeiras**, e o docente não deve ser informado de que está marcando uma dimensão ausente, porque isso induziria a resposta.

**Por que só seis dimensões têm pergunta correspondente no formulário da turma.** As
dimensões 8 a 13 são **assuntos** — resíduo, qualidade do produto, custo, saúde de quem
trabalha, cadeia produtiva, direitos —, e um estudante pode relatar se apareceram na aula:
é fato observável. As dimensões 1 a 7 são **disposições** — trabalho em equipe, autonomia,
senso crítico, responsabilidade, postura de segurança, formulação de hipóteses, comunicação.
Perguntar a um estudante se desenvolveu autonomia ou senso crítico seria pedir que ele se
autoavalie, e a resposta diria mais sobre o que ele acha que se espera dele do que sobre a
aula. É a mesma razão pela qual o formulário não pergunta se a aula foi boa.

A consequência é assumida: as dimensões 1 a 7 ficam sendo intenção declarada do docente, sem
segunda voz. A leitura delas é a do retorno do período, pelo acúmulo — quais o docente marcou
ao longo de um semestre e quais nunca marcou em atividade nenhuma. Foi assim, aliás, que a
pesquisa encontrou o silêncio sobre as dimensões 11 a 13: no planejamento, e não numa
divergência entre o que foi planejado e o que a turma percebeu.

Acrescentar perguntas ao formulário da turma para cobrir as sete restantes foi considerado e
descartado. O formulário leva menos de um minuto, e isso não é conforto: é o que sustenta a
taxa de resposta. Com formulário longo a turma abandona, e com poucas respostas o limite de
três passa a bloquear a tela de confronto o tempo todo.

### Políticas de acesso

| Tabela ou função | Anônimo | Docente autenticado |
|---|---|---|
| `atividades` | nenhum acesso | leitura, inserção e atualização apenas das próprias, por `auth.uid() = docente_id` |
| `respostas` | **apenas inserção**, e só quando a coleta está aberta | **nenhuma leitura da tabela**: as respostas saem agregadas, por função |
| `atividade_publica(codigo)` | executa | executa |
| `respostas_agregadas(atividade_id)` | nenhum acesso | executa, apenas para as próprias atividades |
| `retorno_periodo(inicio, fim)` | nenhum acesso | executa, só para as próprias atividades |
| `acervo(filtros)` | nenhum acesso | executa |

Decisões que estas políticas materializam:

- O estudante **não tem leitura na tabela `atividades`**. Ele obtém os quatro campos de que precisa pela função `atividade_publica`, que não devolve nenhum campo dos cinco eixos. Se pudesse ler a linha, veria o que o professor registrou antes de responder, e as respostas sairiam enviesadas.
- O estudante **não tem leitura na tabela `respostas`**. Só inserção. É isso que impede um estudante de ver o que os colegas responderam.
- A função `acervo` não devolve `docente_id` nem `id`, de modo que a prática fica disponível e quem a conduziu não fica exposto.
- A função `respostas_agregadas` aplica a regra do mínimo de três respostas e verifica a titularidade da atividade antes de devolver qualquer dado.
- **O docente também não tem leitura na tabela `respostas`.** Houve, até 11/12/2026, uma política que lhe dava select nas respostas das próprias atividades. Ela deixava a regra das três respostas valendo apenas para quem entrava pela tela: com o próprio token, o docente pediria as linhas de uma atividade com uma única resposta e a leria inteira pela API. A tela do estudante promete o contrário, e a promessa precisa valer onde o dado está. A política e o grant foram removidos; nada no aplicativo lia a tabela direto.
- **O retorno do período separa dois denominadores.** O que vem do registro do docente — distribuições por eixo, dimensões marcadas e nunca marcadas — considera todas as atividades do período. O que vem da turma — discussão relatada e respostas abertas — considera apenas as atividades com três respostas ou mais. Juntar os dois reabriria a regra pela porta de trás: bastaria subtrair o que as telas de atividade já mostram para isolar o resto, e com uma única atividade abaixo do limite esse resto é a resposta que a regra esconde. A tela informa quantas atividades entraram e quantas aguardam.
- **A régua da discussão relatada é metade ou mais da turma.** Uma atividade conta como relatada quando metade ou mais das respostas marcou que compararam os resultados e discutiram. A opção mais marcada empataria com facilidade em atividades de três respostas, e uma única marcação mediria se o assunto apareceu, não se alcançou a turma.

### Arquitetura de dados

Todo acesso ao Supabase passa por `services/`. Assinaturas:

**`services/auth.ts`**
- `enviarLinkMagico(email: string)` → `Promise<ResultadoEnvio>`, onde `ResultadoEnvio` é
  `{ ok: true }` ou `{ ok: false; motivo: string; detalhe?: string }`. Devolve o motivo da
  recusa, e não apenas um falso: sem a mensagem do Supabase não há como distinguir chave
  inválida, endereço de retorno não liberado e limite de envios atingido.
- `obterSessao()` → `Promise<Sessao | null>`
- `sair()` → `Promise<void>`

**`services/atividades.ts`**
- `criarAtividade(dados: NovaAtividade)` → `Promise<Atividade | null>`
- `listarAtividades(filtro?: FiltroPeriodo)` → `Promise<Atividade[]>`
- `obterAtividade(id: string)` → `Promise<Atividade | null>`
- `encerrarColeta(id: string)` → `Promise<boolean>`

**`services/respostas.ts`**
- `buscarAtividadePublica(codigo: string)` → `Promise<AtividadePublica | null>`
- `enviarResposta(atividadeId: string, resposta: NovaResposta)` → `Promise<boolean>`
- `obterAgregado(atividadeId: string)` → `Promise<Agregado | AguardandoRespostas | null>`

**`services/acervo.ts`**
- `consultarAcervo(filtros: FiltrosAcervo)` → `Promise<ItemAcervo[]>`

**`services/exportacao.ts`**
- `obterExportacao(inicio: string, fim: string)` → `Promise<LinhaExportacao[] | null>`. Uma
  linha por atividade do período, com as respostas já contadas no banco. Abaixo de três
  respostas a atividade aparece sem nenhuma contagem. A função do banco não devolve
  `docente_id`, `id`, `codigo_acesso` nem o texto das respostas abertas.

**`services/periodo.ts`**
- `obterRetornoPeriodo(inicio: string, fim: string)` → `Promise<RetornoPeriodo | null>`

Todas as funções validam os parâmetros antes de chamar o Supabase. Parâmetro ausente ou inválido retorna `null` ou `false`, sem disparar requisição.

### Fluxo de execução

**Registro, pelo docente**
1. `obterSessao()`; sem sessão, redireciona para a entrada.
2. Preenchimento dos quatro blocos, com estado local.
3. `criarAtividade(dados)`; sucesso leva à tela do código e do link.

**Resposta, pelo estudante**
1. A rota `#/r/:codigo` chama `buscarAtividadePublica(codigo)`.
2. `null` leva ao estado de não encontrado; sucesso exibe o formulário.
3. `enviarResposta(atividadeId, resposta)`; sucesso grava a marca no `localStorage` e exibe agradecimento.

**Leitura, pelo docente**
1. `obterAgregado(atividadeId)`.
2. Retorno com `liberado: false` exibe o estado de aguardando respostas, com o total recebido.
3. Retorno liberado exibe a comparação lado a lado.

### Tratamento de falhas

- Falha de rede em qualquer serviço retorna `null` ou `false`, e a interface exibe estado de erro com botão de tentar de novo, sem recarregar a página.
- Código de atividade inválido, inexistente ou de coleta encerrada produz o mesmo estado de não encontrado, sem distinguir os três casos, para não revelar a existência de códigos.
- O formulário do estudante não envia resposta parcial. As quatro perguntas de escolha são obrigatórias; a quinta é opcional.
- O registro da atividade não é salvo pela metade. A gravação ocorre uma vez, no fim do quarto passo.
- Abaixo de três respostas, a tela de confronto não exibe dado nenhum, nem parcial.

### Regras que não podem ser violadas

Estas seis regras são requisito do produto, e não preferência de interface. Alterá-las descaracteriza o instrumento.

1. Nenhuma nota, índice, pontuação, semáforo ou escala em qualquer tela.
2. A comparação entre o registro do docente e o dos estudantes é visível apenas ao docente daquela atividade.
3. Nenhum dado de identificação de estudante é coletado em momento algum.
4. Nenhuma agregação é exibida com menos de três respostas.
5. As três dimensões silenciadas aparecem na lista sem marca que as distinga das demais.
6. Nenhuma tela do fluxo de registro explica o que seria uma boa prática. Ver "De onde vem isto".

## De onde vem isto: a presença da pesquisa no aplicativo

O RePAL é produto educacional de uma dissertação, e a pergunta de como a pesquisa aparece
nele tem uma resposta assumida: **o aplicativo forma pelo registro, e não pelo texto.**

O docente aprende ao ser obrigado a nomear o que fez — quem formulou a investigação, o que
definiu o recorte no tempo, como o resultado foi tratado — e depois ao ver o próprio padrão
acumulado ao longo de um período. O texto explicativo é apoio, nunca o mecanismo.

A alternativa, formar pelo texto, foi descartada por um motivo que vem dos próprios achados:
o vocabulário da EPT circulava entre quatro dos sete docentes pesquisados e não alterou a
prática de nenhum deles. Explicar mais não é o que faltava.

### A pesquisa já está no aplicativo, como arquitetura

Antes de qualquer tela explicativa, o referencial e os resultados já são a estrutura do
produto. Os cinco eixos do registro são a seção 3.2.1 do referencial. As treze dimensões
formativas vêm dos resultados, inclusive as três últimas, que entraram por estarem ausentes
do corpus. As cinco perguntas aos estudantes derivam das categorias da análise. A recusa a
pontuar vem das contradições que a pesquisa identificou. A questão tratada aqui é apenas se
a pesquisa também aparece **escrita**.

### Regra: nenhuma teoria no caminho do registro

**Nenhuma tela do fluxo de registro explica o que seria uma boa prática.** Isto vale para a
tela T2 inteira e para a T4.

A razão é a validade do dado. Se o formulário explicar que o roteiro elaborado pelo docente
não completa o ciclo do questionamento reconstrutivo, o docente passa a saber qual é a
resposta aprovada, e o registro seguinte desliza para ela. O instrumento passaria a ter o
resultado garantido de antemão, que é exatamente o que o seu primeiro eixo mede. É a mesma
regra já declarada para as dimensões formativas ausentes, aplicada ao conjunto.

Há um segundo motivo, de defesa: um instrumento que ensina o que espera ouvir produz dado
contaminado por si mesmo, e isso é difícil de responder depois.

O texto de ajuda dos eixos é a única exceção, e é exceção porque é **descritivo**: diz o que
o eixo observa, não o que seria desejável observar. "Observa o que aconteceu com o resultado,
principalmente quando ele saiu diferente do previsto" não tem resposta certa embutida.

### Onde a pesquisa aparece escrita

**1. Na seção "De onde vem isto", fora do fluxo.** Alcançável pela assinatura do rodapé, e
não pela navegação do topo: quem quer entender vai até lá; quem quer registrar não tropeça
nela. É também o que torna o produto utilizável por outro campus, por quem nunca leu a
dissertação — a diferença entre um produto e um protótipo.

Conteúdo: o que o aplicativo registra e o que ele não faz; o que cada um dos cinco eixos
observa e por que foi escolhido; de onde vêm as treze dimensões; por que não há nota; por
que a configuração fica selada; por que o registro pode ser apagado. Ao final, uma linha
dizendo de que pesquisa isto saiu.

**2. No retorno do período (T6), em registro descritivo.** Ali o docente olha de propósito
para o próprio acúmulo, e os dados daquele período já estão coletados e selados: não há
passado a ajustar. "Estas três dimensões não apareceram em nenhuma das suas doze atividades"
é a pesquisa falando, sem uma citação sequer, e sem dizer que isso é bom ou ruim.

**3. Na documentação do produto**, apêndice da dissertação, onde a articulação completa cabe
com autores e seções.

### Sem citação de autor na interface

Nenhuma tela traz "como lembra Fulano (ano)". O conceito entra inteiro, na linguagem de quem
usa; o nome fica na documentação. Citação numa tela que o docente abre em pé no laboratório
não ensina ninguém e dá ao aplicativo o tom de quem corrige quem o usa.

## Instruções Visuais

### Identidade

A identidade é própria, e não a identidade visual do IFS. O RePAL é produto de uma
dissertação e instrumento de uso voluntário, não sistema oficial do instituto: dar a ele
aparência de sistema institucional sugeriria uma adoção que não existe.

**A aplicação é monocromática, e isso é requisito.** Cinco das regras invioláveis são, no
fundo, regras visuais: nada de nota, escala, semáforo, cor de alerta ou rótulo de
divergência sobre o que foi registrado. Um aplicativo com verde e vermelho, medidores e
destaques de estado contradiz os achados da pesquisa pela aparência, mesmo sem exibir nota
alguma — o docente que abre a tela e vê cara de avaliação se sente avaliado. Nenhuma cor,
portanto, carrega significado de estado.

**O verde dos Institutos Federais aparece em um lugar só.** É o Pantone 376 C
(`#84BD00`), da marca padronizada da Rede Federal, e entra como régua de margem: na marca e
na assinatura do rodapé. Nunca em conteúdo, resultado ou estado. É o parentesco
institucional sem a apropriação indevida.

**A cor de alerta existe para falha do sistema** — rede fora, campo inválido, envio
recusado — e não pode ser aplicada a nada que o docente ou a turma tenham registrado.

| Token | Valor | Uso |
|---|---|---|
| `papel` | `#F4F6F5` | Fundo da aplicação |
| `superficie` | `#FFFFFF` | Campos, blocos de mensagem, topo |
| `tinta` | `#17231E` | Texto principal, botão primário, foco |
| `tinta-media` | `#55635D` | Texto secundário, navegação inativa |
| `traco` | `#D9E0DC` | Fios de separação e bordas |
| `margem` | `#84BD00` | Régua da marca e da assinatura, e nada mais |
| `alerta` | `#9B2C2C` | Falha do sistema, nunca conteúdo pedagógico |

**Tipografia:** IBM Plex Sans, em arquivo variável servido pelo próprio projeto, sem CDN,
para que o build publicado continue funcionando sem depender de terceiros. Corpo base de
17px, acima do costume, porque o docente preenche o registro em pé, no laboratório, às
vezes de luvas. Escala modular de 13 a 42px.

**A marca** é uma régua de margem com três traços de registro ao lado: o gesto de anotar o
que aconteceu, à margem da página. Vive em `components/dominio/Marca.tsx`, em duas versões,
e o mesmo gesto se repete na assinatura do rodapé.

**Texto corrido justificado, com hifenização.** Os parágrafos de texto corrido usam o
utilitário `prosa`, que justifica e liga a separação silábica. A hifenização não é
enfeite: justificar sem ela abre vãos irregulares entre as palavras, sobretudo na coluna
estreita do celular. Rótulo, botão e linha de dados seguem alinhados à esquerda —
justificar duas ou três palavras não justifica nada.

**Estrutura em linhas, não em cartões.** As listas de atividades e do acervo são separadas
por fios, como um livro de registro, e não por cartões com sombra. O fio informa onde um
registro termina e outro começa; o cartão apenas decora.

### Layout

- Mobile-first. O formulário do estudante roda em celular, e é a tela de maior uso.
- Fundo claro e neutro; conteúdo centralizado com largura máxima de 900px nas telas do docente e de 560px no formulário do estudante.
- Tipografia de corpo generoso, porque o docente preenche o registro em pé, no laboratório, muitas vezes com luvas.
- Áreas de toque grandes nas opções de escolha única, no formato de cartões selecionáveis, não de radio buttons pequenos.
- Sem barra lateral. Navegação por topo simples: minhas atividades, acervo, retorno do período, sair.

### T1 — Entrada e lista de atividades

- Sem sessão: campo de e-mail e botão de enviar link, com instrução clara.
- Com sessão: lista das atividades do docente, mais recentes primeiro, com componente, laboratório, data, taxa de resposta e indicação de coleta aberta ou encerrada.
- Botão destacado de nova atividade.
- Estado vazio: mensagem explicando o que o app faz e um único botão de registrar a primeira atividade.

### T2 — Nova atividade

- Quatro passos, com barra de progresso e navegação para frente e para trás.
- Passo 1, identificação. Passo 2, os cinco eixos, agrupados com o nome do eixo como título. Passo 3, escala industrial e resumo do roteiro. Passo 4, as treze dimensões.
- O nome do eixo aparece como título do grupo, sem explicação teórica. Um ícone de ajuda abre o texto curto do que o eixo observa.
- O campo de tratamento do desvio aparece apenas quando a resposta anterior é afirmativa.
- Botão de salvar apenas no quarto passo.

### T3 — Link dos estudantes

- Código em tipografia grande, legível de longe, para o docente ditar à turma se precisar.
- QR grande, para projeção ou para a turma apontar a câmera.
- Link completo com botão de copiar e confirmação visual da cópia.
- Instrução de uma linha sobre o que dizer aos estudantes.

### T4 — Formulário do estudante

- Tela única, sem login, sem barra de navegação.
- Topo com componente, laboratório e data, em texto pequeno, apenas para confirmação.
- Abaixo do topo, a garantia de anonimato em texto corrido, antes da primeira pergunta. Não é aviso legal em letra miúda: é a condição para a resposta ser honesta, e precisa ser lida.
- As cinco perguntas em sequência, com as opções como cartões de toque.
- Botão de enviar fixo no rodapé, habilitado quando as quatro primeiras estão respondidas.
- Após o envio, tela de agradecimento sem possibilidade de ver respostas.
- Se já respondeu naquele aparelho, aviso e opção de responder de novo mesmo assim.

### T5 — Respostas da atividade

- Cabeçalho com componente, laboratório, data e taxa de resposta.
- Abaixo de três respostas: mensagem de que a exibição aguarda mais respostas, com o total recebido, e nada mais.
- A partir de três: duas colunas, "o que registrei" e "o que a turma relatou", alinhadas por tema.
- Sem cor de alerta, sem ícone de atenção, sem rótulo de divergência. Os dois registros lado a lado e nada mais.
- Respostas abertas em lista, em ordem aleatória.
- Botão de encerrar a coleta.

### T6 — Retorno do período

- Seletor de período.
- Distribuições por eixo, em barras horizontais de `div`, com o rótulo e o número absoluto.
- Blocos das dimensões marcadas e, em destaque, **das dimensões nunca marcadas**, com a lista nominal.
- Comparação entre discussão prevista e discussão relatada.
- Lista das respostas abertas do período.
- Botão de exportar CSV.

### T7 — Acervo

- Campo de busca e três filtros: laboratório, componente, dimensão.
- Resultados em cartões com a configuração pedagógica resumida e o resumo do roteiro.
- Nenhum nome de docente em nenhum lugar da tela.
- Estado vazio com instrução de ajustar os filtros.

### T8 — De onde vem isto

- **Rota pública, sem autenticação.** O rodapé aparece também na tela de acesso, e um link ali que exigisse login devolveria a pessoa à tela de login. Além disso, quem ainda está decidindo se vai usar o aplicativo precisa poder ler antes de ter conta, e o produto precisa ser examinável por banca, orientação ou coordenação de outro campus sem que alguém crie um acesso para cada um. A tela não exibe dado de ninguém.
- Alcançável pela assinatura do rodapé em qualquer tela do docente. Não entra na navegação do topo.
- **A tela T4 não leva a esta seção.** A T8 explica o que o registro do docente observa; um estudante que a lesse antes de responder saberia com o que a sua resposta vai ser confrontada, e ajustaria — a mesma contaminação que mantém a teoria fora do fluxo de registro, do outro lado. A tela do estudante segue sem barra de navegação e sem rodapé com link.
- Texto corrido, em coluna estreita, sem formulário e sem ação.
- Sem citação de autor e sem referência bibliográfica no corpo. Uma linha ao final diz de que pesquisa o aplicativo saiu.
- Escrita para quem nunca leu a dissertação, inclusive de outro campus.

### Estados de interface

- **Vazio:** sem atividades, sem resultados de busca, sem respostas no período.
- **Carregando:** indicador em todas as consultas ao banco.
- **Sucesso:** conteúdo exibido.
- **Erro:** mensagem simples e botão de tentar de novo, sem recarregar.
- **Aguardando respostas:** exclusivo da tela T5, quando há menos de três respostas.

## Critérios de Aceitação

> Percorridos item a item em 12/12/2026, tarefa 7.1. A evidência de cada um está
> registrada em `tasks.md`, na própria tarefa.

- [x] Docente entra por link mágico e a sessão persiste entre visitas.
- [x] Registro completo de uma atividade em menos de dois minutos, medido com cronômetro.
- [ ] Código, link e QR gerados e funcionando em celular com a rede do campus. *(o QR foi verificado em celular na rede local; falta a rede do campus, que vai junto com a tarefa 8.1)*
- [x] Estudante responde sem login e sem que nenhum dado de identificação seja gravado.
- [x] Estudante não consegue ler, por nenhum caminho, o que o docente registrou nem o que os colegas responderam, verificado com o token anônimo direto no banco.
- [x] Docente não consegue ler respostas de atividade que não é sua, verificado com dois usuários.
- [x] A tela de confronto não exibe dado algum com menos de três respostas, e a regra resiste a chamada direta à função do banco.
- [x] Nenhuma tela exibe nota, índice, pontuação, semáforo ou indicador de divergência.
- [x] O retorno do período lista corretamente as dimensões nunca marcadas.
- [x] Exportação em CSV abre no Excel e no LibreOffice com acentuação correta.
- [x] Acervo não exibe nome nem identificador de docente em nenhum lugar.
- [x] Coleta encerrada recusa resposta no banco, e não apenas na interface.
- [x] Fluxo completo testado em viewport de celular e de desktop.

## Origem dos requisitos na pesquisa

Cada parte do produto deriva de um achado. Esta seção existe para a redação do capítulo 6 da dissertação e para que qualquer alteração futura saiba o que está alterando.

| Parte do produto | Origem | Capítulo 6 |
|---|---|---|
| Os cinco eixos do bloco B | Subseção 3.2.1 do referencial, que nomeia os eixos como dimensões observáveis e anuncia que o produto construiria critérios sobre elas | 6.4.2 e 6.6 |
| As dez primeiras dimensões do bloco D | Subseção 3.2.2 e seção 2.2, mais as categorias 3 e 4 da análise | 6.4.3 |
| As dimensões 11, 12 e 13 | Subseção 5.5.8, o silêncio sobre condições de trabalho, organização coletiva e posição do trabalhador na cadeia | 6.4.3 |
| O bloco C, escala industrial | Subseção 3.2.4 e a prática registrada na 5.3.2, do docente que explicita a adaptação de escala aos estudantes | 6.4.3 |
| As cinco perguntas aos estudantes, e a decisão de não perguntar satisfação | Subseção 5.4.8, sobre a adesão afirmativa sem elaboração | 6.4.4 |
| A pergunta 4, sobre o resultado fora do esperado | Eixo 5 da subseção 3.2.1 e Borges (2002) sobre o "jogo viciado" | 6.4.4 |
| A pergunta 5, aberta | Subseção 5.9.2, em que nenhum dos dezessete discentes propôs alteração no modo de conduzir a prática | 6.4.4 |
| A tela de confronto sem juízo | Requisito 4 da subseção 5.9.4 e o achado da 5.8.3 | 6.4.4 e 6.4.6 |
| O acervo sem nome de docente | Requisito 5 da subseção 5.9.4 e a 5.8.3, sobre práticas que desaparecem com quem as conduz | 6.4.5 |
| O limite de dois minutos | Requisito 3 da subseção 5.9.4 e a 5.6.5, sobre a carga administrativa já acumulada pelo docente | 6.4.1 |
| O mínimo de três respostas | Subseção 4.6 e a turma de três estudantes do EMI em Alimentos, registrada na 5.6.2 | 6.4.6 |
| A ausência de escala e de pontuação | Subseção 3.2.1, que exige escala, parâmetro e forma de apuração, e a 5.8.3, que torna a escala indefensável | 6.6 |
| A arquitetura sem servidor e a conta institucional | Decisão de projeto, declarada como limite | 6.5 e 6.7 |
| O deslocamento do objeto do registro | Art. 40 da Resolução nº 20/2013/CS, analisado na subseção 5.1.2 | 6.1 e 6.4 |
| A ausência de teoria no fluxo de registro | A pesquisa mostrou que o vocabulário da EPT circulava entre quatro dos sete docentes sem alterar a prática de nenhum: explicar mais não era o que faltava. E um formulário que ensina o que espera ouvir produz dado contaminado por si mesmo | 6.4.2 e 6.6 |
| A seção "De onde vem isto", fora do fluxo | O produto precisa ser utilizável por quem nunca leu a dissertação, inclusive em outro campus, sem que a explicação atravesse o caminho de quem só quer registrar | 6.6 |
