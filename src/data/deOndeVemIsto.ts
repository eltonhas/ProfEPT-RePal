/*
  O texto da seção "De onde vem isto", tela T8.

  Mora aqui, e não dentro da tela, pela mesma razão que os enunciados do
  registro moram em EIXOS: texto em arquivo de dados é texto que se revisa sem
  abrir componente nenhum.

  A regra que governa cada linha deste arquivo está no PRD, em "Regra: nenhuma
  teoria no caminho do registro". Em resumo: nada aqui diz qual resposta do
  registro seria a desejável. Cada eixo é descrito pelo que observa e pelo que o
  docente verá no retorno do período — nunca por um adjetivo sobre as opções.
  Se uma frase daqui ensinar a resposta aprovada, o registro seguinte desliza
  para ela e o instrumento passa a medir a si mesmo.

  Nenhuma citação de autor, em lugar nenhum. O conceito entra inteiro, na
  linguagem de quem usa; os nomes ficam na documentação do produto.
*/

export type Bloco = {
  titulo: string
  paragrafos: readonly string[]
}

export const ABERTURA: readonly Bloco[] = [
  {
    titulo: 'O que o RePAL faz, e o que ele não faz',
    paragrafos: [
      'O RePAL registra como uma atividade de laboratório foi organizada e ouve o que a turma percebeu dela. Depois põe as duas coisas lado a lado, na mesma tela.',
      'Ele não avalia a aula, não dá nota, não compara docentes e não produz nada que vá para a sua vida funcional. O registro é seu. Nenhuma chefia tem tela para olhar o que você registrou, e o acervo, que é a parte visível para os colegas, não mostra quem conduziu cada prática.',
      'O que ele pede de você são poucos minutos depois da aula. O que devolve é o seu próprio padrão ao longo de um período — que é uma coisa difícil de enxergar quando se olha uma aula de cada vez.',
    ],
  },
]

/**
 * Uma entrada por eixo, na ordem de EIXOS. A chave é o número do eixo, e o
 * título vem de lá: aqui fica só a descrição.
 */
export const SOBRE_OS_EIXOS: Readonly<Record<1 | 2 | 3 | 4 | 5, string>> = {
  1: 'Observa quem formulou a pergunta que a prática foi investigar, e se o resultado já estava garantido antes de começar. No retorno do período você vê em quantas das suas atividades a pergunta veio de você e em quantas veio da turma.',
  2: 'Observa o que decidiu até onde o processo foi no tempo da aula: o horário, o próprio processo, ou nada, porque coube. No retorno você vê quantas vezes o recorte veio do relógio e quantas veio do próprio processo.',
  3: 'Observa se a configuração física do laboratório permitiu o processo previsto e se deu para circular entre as bancadas. É a parte do registro que fala menos do seu trabalho e mais das condições em que ele acontece.',
  4: 'Observa como você atuou durante a atividade, de onde veio o roteiro, quem preparou o material e se a turma trabalhou em grupos. No retorno, as quatro respostas aparecem distribuídas ao longo do período.',
  5: 'Observa o que aconteceu com o resultado, principalmente quando ele saiu diferente do previsto, e se houve discussão coletiva. É o único eixo com contraparte direta na resposta dos estudantes: no retorno do período, o que você registrou aparece ao lado do que a turma relatou.',
}

export const EIXOS_DEPOIS = [
  'Além dos cinco, o registro pergunta se a diferença entre o que foi feito ali e a escala industrial chegou a ser conversada com a turma.',
] as const

export const FECHAMENTO: readonly Bloco[] = [
  {
    titulo: 'As treze dimensões formativas',
    paragrafos: [
      'No quarto passo do registro há uma lista de treze dimensões, e você marca as que a atividade trabalhou. A lista saiu do que docentes da área nomearam como propósito formativo das suas práticas, somado aos temas que a formação técnica da área envolve.',
      'Não há número certo de marcações. Marcar três não é pior que marcar oito, e a lista não está em ordem de importância.',
      'O que o retorno do período faz com isso é simples: mostra quantas vezes cada dimensão foi marcada e lista as que não foram marcadas nenhuma vez. Essa segunda lista é a que não dá para ver olhando uma aula de cada vez.',
    ],
  },
  {
    titulo: 'O que a turma responde',
    paragrafos: [
      'A turma recebe um link ou um QR e responde cinco perguntas, em menos de um minuto. As perguntas são sobre o que a turma fez: quem decidiu o procedimento, o que foi feito com os resultados, se algum assunto além do procedimento apareceu, o que aconteceu quando o resultado saiu diferente, e uma pergunta aberta sobre para que a prática serviu.',
      'Nenhuma pergunta é sobre você. Nenhuma pede que o estudante avalie a aula ou dê nota a alguém.',
      'As respostas são anônimas, e não é promessa de interface: o formulário não coleta nem o nome, nem o e-mail, nem a turma, e não há campo no banco para guardar isso. Você vê o conjunto, nunca uma resposta individual — e as respostas só aparecem para você a partir da terceira recebida, para que numa turma pequena ninguém seja identificável pela ordem em que respondeu.',
      'O estudante também não vê o que você registrou. Se visse, responderia o que você escreveu, e a comparação passaria a comparar você com o seu próprio eco.',
    ],
  },
  {
    titulo: 'Por que não existe nota',
    paragrafos: [
      'Seria possível somar as respostas do registro e devolver um número. O RePAL não faz isso, por duas razões.',
      'A primeira é que boa parte do que ele registra não está nas suas mãos. A configuração do laboratório, o tempo da aula, o material disponível no dia — pontuar essas respostas seria dar nota ao docente pelas condições do campus.',
      'A segunda é que uma nota muda o que você registra. A partir do momento em que existe pontuação, existe resposta que pontua melhor, e o registro começa a descrever a aula que dá pontos em vez da aula que aconteceu. Aí ele deixa de servir para a única coisa que faz: mostrar o seu padrão real.',
    ],
  },
  {
    titulo: 'O que acontece com o registro depois',
    paragrafos: [
      'Enquanto nenhuma resposta chegou, você edita tudo. Depois da primeira resposta da turma, a configuração pedagógica fica travada: os cinco eixos, a pergunta sobre a escala industrial e as dimensões marcadas. Componente, laboratório, data, número de estudantes e resumo do roteiro continuam editáveis.',
      'A razão é que aquele registro virou um dos lados de uma comparação. Se ele mudasse depois que a turma respondeu, a comparação deixaria de comparar duas coisas e passaria a comparar uma coisa com ela mesma, corrigida.',
      'Apagar, você pode a qualquer momento, inclusive depois das respostas. O uso do RePAL é voluntário, e um registro que não se pode apagar é um registro que se pensa duas vezes antes de fazer. A tela avisa quantas respostas vão junto, porque elas vão.',
    ],
  },
]

/*
  A última seção, a da origem.

  Vale para ela a mesma regra do resto do arquivo, numa forma própria: conta o
  que a pesquisa perguntou, e não o que ela respondeu. Não é só cautela — quem
  recebe a conclusão pronta numa tela não tem motivo para procurar as cem
  páginas, e a seção existe justamente para dar esse motivo.
*/
export const DISSERTACAO = {
  titulo:
    'Os laboratórios como espaços pedagógicos na Educação Profissional e Tecnológica: articulação entre teoria, prática e mundo do trabalho no IFS – Campus Glória',
  programa: 'Mestrado Profissional em Educação Profissional e Tecnológica (ProfEPT)',
  // O campus já aparece no título; repeti-lo aqui seria redundante.
  instituicao: 'Instituto Federal de Educação, Ciência e Tecnologia de Sergipe',
  /*
    Fica vazio até a dissertação ser depositada no repositório, depois da
    defesa. Enquanto estiver vazio, a tela não mostra linha nenhuma sobre onde
    encontrá-la: é uma constante para trocar, e não um texto para reescrever.
  */
  endereco: '',
} as const

export const ORIGEM: Bloco = {
  titulo: 'De onde isto vem',
  paragrafos: [
    'O RePAL é o produto educacional de uma dissertação de mestrado.',
    'A pergunta que ela foi responder: como docentes, estudantes e egressos de um campus entendem e usam os seus laboratórios, e o quanto isso corresponde à função pedagógica que a legislação educacional e os documentos da própria instituição atribuem a esses espaços.',
    'Para responder, a pesquisa ouviu docentes, estudantes e egressos de dois cursos — Tecnologia em Laticínios e Técnico em Alimentos integrado ao Ensino Médio — e examinou as normas que regulamentam os laboratórios do campus. A discussão gira em torno da articulação entre teoria, prática e mundo do trabalho, que é o que dá título ao trabalho.',
    'Este aplicativo é parte da própria pesquisa: um dos seus objetivos era propor algo que respondesse ao que ela viesse a encontrar.',
  ],
}
