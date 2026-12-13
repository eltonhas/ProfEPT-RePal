# RePAL — Registro Pedagógico de Atividades Laboratoriais

Aplicação web para registro da **configuração pedagógica** de atividades realizadas em
laboratório, com devolução do acúmulo desses registros ao docente e constituição de um
acervo consultável pelo campus.

**No ar:** <https://eltonhas.github.io/ProfEPT-RePal/>

O RePAL é o produto educacional de uma dissertação do Mestrado Profissional em Educação
Profissional e Tecnológica (ProfEPT), desenvolvida no Instituto Federal de Sergipe,
Campus Glória. Cada requisito do aplicativo deriva de um achado da pesquisa de campo; a
correspondência está registrada em [`.plan/prd.md`](.plan/prd.md), na seção "Origem dos requisitos na
pesquisa".

## O que ele faz

- O docente entra por link mágico enviado ao e-mail.
- Registra a atividade em quatro blocos de opções fechadas, em menos de dois minutos.
- O app gera um código, um link e um QR para a turma.
- Os estudantes abrem o link no celular, sem login, e respondem cinco perguntas.
- O docente vê as respostas agregadas ao lado do que ele mesmo registrou.
- Pode editar o registro e encerrar a coleta a qualquer momento, e apagá-lo também.
- Ao fim do período, lê o retorno acumulado e exporta em planilha.
- O acervo das atividades fica consultável por qualquer docente do campus.
- A seção "De onde vem isto", alcançável pelo rodapé, explica o que o aplicativo registra e
  de que pesquisa ele saiu. Fica fora do caminho de quem só quer registrar.
- O aplicativo é instalável no celular e no computador, com nome e ícone próprios.

## O que ele não faz

Não atribui nota, índice, pontuação ou sinalização de certo e errado. Não identifica
estudantes. Não produz ranking de docentes nem relatório para a gestão. A função principal
é memória institucional; a autoavaliação docente é consequência do acúmulo, não objetivo
declarado.

## Pilha

Vite, React, TypeScript, Tailwind CSS, React Router em modo *hash*, Supabase
(autenticação por link mágico, PostgreSQL e políticas de acesso por linha). Publicação em
GitHub Pages por GitHub Actions. Sem biblioteca de componentes e sem biblioteca de
gráficos.

É instalável como aplicativo por manifesto, **sem service worker**: o Chromium deixou de
exigi-lo para instalar, e o aplicativo não funciona sem rede de qualquer modo, porque toda
tela consulta o banco. Sem cache de aplicação também não há risco de servir uma versão
velha depois de uma publicação.

## Instalação

Requisitos: Node.js 20 ou superior e uma conta no Supabase. A versão usada na
construção e no build de referência é a 22.23.5.

As versões das dependências estão fixadas em `package.json`, sem faixas de compatibilidade,
para que o build continue reproduzível anos depois. O TypeScript está fixado em 5.9.3, e não
na versão 7, porque o `typescript-eslint` declara compatibilidade apenas até a versão 6.

```bash
git clone <url-do-repositorio>
cd repal
npm install
```

### Configuração

Copie o modelo de variáveis de ambiente e preencha com os dados do seu projeto do Supabase
(Project Settings → API Keys):

```bash
cp .env.example .env.local
```

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

A publishable key substitui a antiga anon key, descontinuada pelo Supabase até o fim de
2026, e é pública por natureza: pode ir para o navegador. O que protege os dados são as
políticas de acesso por linha do banco, não o sigilo dessa chave. A secret key
(`sb_secret_...`) não entra no projeto em lugar nenhum, porque ignora essas políticas.
Nunca versione o `.env.local`.

### Banco de dados

No painel do Supabase, abra o **SQL Editor** e execute o conteúdo de
[`supabase/schema.sql`](supabase/schema.sql) inteiro, uma vez. O arquivo cria as tabelas,
as políticas de acesso e as funções de leitura. Não há CLI de migração no projeto: o
esquema é aplicado manualmente e versionado em um único arquivo.

Em **Authentication → Providers**, mantenha ativo apenas o provedor de e-mail (link
mágico) e desative a criação de senha.

## Execução

```bash
npm run dev        # servidor de desenvolvimento (porta 5173)
npm run build      # typecheck e build de produção em dist/
npm run preview    # servir o build localmente
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
```

O `build` roda o `tsc --noEmit` antes de empacotar: erro de tipo derruba o build em vez de
chegar ao ar.

### Testar no celular

O QR e o link da turma são gerados a partir do endereço em que a página está aberta. Em
`http://localhost:5173` o QR carrega `localhost`, que no celular significa o próprio
celular: ele não abre. Não é defeito — em produção o endereço é o real e o QR o acompanha
sozinho, sem configuração.

Para testar em aparelho de verdade, suba o servidor acessível pela rede:

```bash
npm run dev -- --host
```

O Vite imprime um endereço `Network`, com o IP da máquina. **Abra o app no computador por
esse endereço**, e não por `localhost`: daí em diante o QR carrega o IP e o celular abre.

Duas coisas aparecem no caminho. O firewall pede autorização na primeira vez, para a rede
privada. E o login por link mágico falha nesse endereço até ele ser cadastrado em
**Authentication → URL Configuration → Redirect URLs**, no painel do Supabase, pela mesma
razão: o retorno do link usa o endereço da página.

## Publicação

Para publicar: o push na branch `main` dispara o workflow
[`.github/workflows/publicar.yml`](.github/workflows/publicar.yml), que confere os segredos,
roda lint e build e publica em GitHub Pages. Também dá para disparar pelo botão, na aba
Actions, sem precisar de um commit novo.

Duas configurações no repositório, uma vez só, antes da primeira publicação:

- **Settings → Pages → Source: GitHub Actions.** Sem isso o passo de publicação falha
  dizendo que o Pages não está habilitado para Actions.
- **Settings → Secrets and variables → Actions:** `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_PUBLISHABLE_KEY`, com os mesmos valores do `.env.local`.

O endereço publicado é <https://eltonhas.github.io/ProfEPT-RePal/>. O `base: './'` do Vite
faz o build funcionar em qualquer subpasta, sem depender do nome do repositório.

Depois da primeira publicação, três coisas mudam de endereço ao mesmo tempo e precisam ser
conferidas juntas: o QR passa a carregar o domínio real, as **Redirect URLs** do Supabase
precisam incluí-lo, e só então o link mágico funciona no ar. Em celular Android, a
instalação do aplicativo só é oferecida sobre HTTPS, o que também só acontece a partir
daí.

O roteamento usa modo *hash* (`/#/acervo`) porque o GitHub Pages não reescreve rotas de
aplicação de página única. Recarregar uma URL interna sem o `#` resultaria em 404.

A pasta `dist/` é versionada junto com o código, e por isso não está no `.gitignore`. A
razão é a condição de produto educacional: o aplicativo publicado precisa continuar
funcionando sem depender de alguém conseguir recompilá-lo anos depois.

## Organização do código

```
src/
├── lib/         cliente único do Supabase
├── types/       modelos de dados em TypeScript
├── data/        dimensões formativas, eixos e rótulos das opções
├── services/    todo o acesso ao Supabase
├── utils/       código de acesso, validação, datas, rótulos, planilha e CSV
├── components/
│   ├── ui/        primitivos, sem conhecimento do domínio
│   └── dominio/   componentes que conhecem os conceitos do RePAL
└── pages/       as telas T1 a T8, mais a de rota desconhecida
```

Duas regras organizam o resto:

- **Nada chama o Supabase fora de `services/`.** `utils/` e `services/` não importam React
  nem tocam o DOM — recebem dados e devolvem dados.
- **Um componente, uma função.** Se a descrição do que ele faz precisa de um "e", ele é
  dois componentes. Markup repetido vira componente na segunda ocorrência, não na
  primeira.

Os nomes de variáveis, funções, componentes e campos do banco estão em português, porque o
produto é institucional e quem vai mantê-lo depois lê português.

## Privacidade

As respostas dos estudantes são anônimas e o banco não guarda nenhum identificador deles.
O agregado de uma atividade só é liberado ao docente a partir de três respostas, para que
nenhuma resposta individual possa ser isolada. Um docente não acessa as respostas de
atividades de outro docente, e o acervo não expõe autoria. Essas restrições são aplicadas
no banco, por políticas de acesso por linha e funções com privilégio definido, e não
apenas na interface.

Nenhum papel tem leitura direta na tabela de respostas: ela só aceita inserção, e os
agregados saem por função. O estudante, com o token anônimo, não consegue ler nem a
atividade nem as respostas dos colegas — o único caminho aberto a ele devolve componente,
laboratório e data, e nenhum campo do que o docente registrou. Fosse diferente, ele saberia
com o que a sua resposta vai ser comparada antes de respondê-la.

## Documentação do projeto

- [`.plan/prd.md`](.plan/prd.md) — requisitos do produto, modelo de dados, regras invioláveis e a
  origem de cada requisito na pesquisa
- [`.plan/tasks.md`](.plan/tasks.md) — divisão do desenvolvimento em tarefas, com critérios de
  aprovação
- [`.plan/CLAUDE.md`](.plan/CLAUDE.md) — convenções de código e estrutura de pastas

Cada tarefa do `tasks.md` carrega, junto do critério de aprovação, o registro do que foi
verificado para aprová-la — inclusive o que foi testado direto no banco.

## Licença e autoria

Desenvolvido por Elton Hugo no âmbito do Mestrado Profissional em Educação Profissional e
Tecnológica (ProfEPT) — Instituto Federal de Sergipe.
