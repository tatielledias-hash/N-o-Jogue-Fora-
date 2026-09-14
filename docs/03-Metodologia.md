# Metodologia

A metodologia adotada pela equipe para o desenvolvimento do projeto **Não Joga Fora** utiliza uma abordagem ágil, com divisão de responsabilidades entre os integrantes e acompanhamento das atividades por meio do GitHub e do GitHub Projects.

Durante a primeira etapa do projeto, a equipe concentrou-se na definição do problema, objetivos, público-alvo, personas, histórias de usuário, requisitos, restrições, casos de uso e demais elementos da especificação da solução. A partir dessa definição, as atividades das etapas seguintes foram distribuídas entre os integrantes de acordo com as responsabilidades estabelecidas pela equipe.

A organização do projeto utiliza o GitHub para hospedagem e controle do código-fonte e da documentação, enquanto o GitHub Projects é utilizado para acompanhamento das tarefas e do andamento do desenvolvimento por meio de um quadro Kanban.

## Relação de Ambientes de Trabalho

Os artefatos do projeto são desenvolvidos e gerenciados utilizando diferentes plataformas e ferramentas, cada uma com uma finalidade específica.

| Ambiente | Plataforma/Ferramenta | Finalidade | Link de Acesso |
| :--- | :--- | :--- | :--- |
| Controle de versão e repositório | GitHub | Hospedagem do código-fonte, documentação, Issues e colaboração entre os integrantes | [Repositório do projeto](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2026-2-e3-proj-mov-t2-naojogafora) |
| Gerenciamento de projeto | GitHub Projects | Organização das atividades e acompanhamento do andamento do projeto por meio do quadro Kanban | [GitHub Projects](https://github.com/orgs/ICEI-PUC-Minas-PMV-ADS/projects/3004/views/1) |
| Controle de versão local | Git | Registro e gerenciamento das alterações realizadas nos arquivos do projeto | [Git](https://git-scm.com/) |
| Desenvolvimento | Visual Studio Code | Edição e desenvolvimento dos arquivos e códigos da aplicação | [Visual Studio Code](https://code.visualstudio.com/) |
| Prototipação e interface | Figma | Criação dos wireframes, protótipos e definição visual das telas da aplicação | [Figma](https://www.figma.com/) |
| Comunicação | WhatsApp | Comunicação entre os integrantes da equipe e alinhamento das atividades | — |

## Controle de Versão

A ferramenta de controle de versão adotada no projeto foi o **Git**, sendo o **GitHub** utilizado como plataforma para hospedagem do repositório e colaboração entre os integrantes da equipe.

O repositório centraliza tanto os arquivos de documentação quanto os artefatos relacionados ao desenvolvimento da aplicação.

A equipe utiliza a seguinte convenção para as branches:

- `main`: versão principal e estável do projeto;
- `develop`: branch utilizada para integração das alterações em desenvolvimento;
- `feature/nome-da-funcionalidade`: branch utilizada para o desenvolvimento de funcionalidades ou alterações específicas.

As alterações são desenvolvidas preferencialmente em branches específicas e, após sua conclusão, são integradas às branches correspondentes por meio de **merge**. A branch `main` representa a versão principal e estável do projeto.

Os **commits** são utilizados para registrar as alterações realizadas nos arquivos do projeto, permitindo acompanhar a evolução do desenvolvimento e identificar as modificações realizadas pelos integrantes.

### Gerenciamento de Issues

As atividades do projeto são registradas por meio das **Issues do GitHub**, permitindo identificar as tarefas que precisam ser realizadas e atribuí-las aos respectivos integrantes da equipe.

As Issues são utilizadas para organizar as responsabilidades individuais e acompanhar a execução das atividades. Cada tarefa pode ser associada ao integrante responsável por sua realização por meio do recurso de *Assignees*.

Para facilitar a identificação das atividades, são utilizadas etiquetas (*labels*) de acordo com a natureza da tarefa, tais como:

- `documentation`: alterações ou acréscimos relacionados à documentação;
- `bug`: correção de problemas identificados;
- `enhancement`: melhoria de uma funcionalidade existente;
- `feature`: implementação de uma nova funcionalidade.

## Gerenciamento de Projeto

O gerenciamento do projeto é realizado de forma colaborativa, com divisão das responsabilidades entre os integrantes da equipe e acompanhamento das atividades por meio do GitHub Projects.

As entregas são organizadas de acordo com as etapas do projeto e distribuídas entre os integrantes, permitindo que cada membro seja responsável por determinados artefatos da documentação e do desenvolvimento.

### Divisão de Papéis

A equipe realizou a divisão das responsabilidades considerando as diferentes etapas de documentação, modelagem, desenvolvimento e testes do projeto.

| Integrante | Responsabilidades |
| :--- | :--- |
| **Ana** | Introdução + Problema; Diagrama de Classes; Modelo ER/Relacional; Modelo Físico |
| **Tatielle** | Objetivos + Justificativa; Mapeamento Requisitos x Código; Prints de Evidência (Kanban, Contribuições e Comentários) |
| **Maíra** | Público-Alvo + Personas + Histórias de Usuários; Gerenciamento de Tempo + Gestão de Orçamento; Planos de Testes do Plano de Testes de Software e Plano de Testes de Usabilidade |
| **Mona** | Requisitos + Restrições; BPMN (2 processos); Indicadores; Tecnologias/Hospedagem; Qualidade de Software |
| **Jéssica** | Matriz de Rastreabilidade; Gerenciamento de Equipe; Ambientes; Controle de Versão; Gerenciamento de Projeto; Identidade Visual/Layout; Gerenciamento do Kanban |
| **Igor** | Diagrama de Casos de Uso; Diagrama de Fluxo; Wireframes |

A divisão de responsabilidades pode ser ajustada ao longo do desenvolvimento conforme a necessidade do projeto, mantendo a colaboração entre os integrantes da equipe.

### Processo

A equipe utiliza uma abordagem ágil para organizar e acompanhar o desenvolvimento do projeto, utilizando o **GitHub Projects** como ferramenta de gerenciamento.

As atividades são registradas como Issues no GitHub e organizadas em um quadro Kanban. O quadro permite acompanhar visualmente o estado de cada atividade desde o planejamento até sua conclusão.

O fluxo de trabalho utilizado pela equipe é composto pelas seguintes etapas:

- **Backlog:** reúne as entregas e atividades planejadas que ainda não foram iniciadas;
- **To Do:** reúne tarefas específicas já definidas e prontas para execução;
- **In Progress:** reúne as atividades que estão sendo realizadas;
- **In Review:** reúne atividades concluídas que aguardam revisão ou conferência;
- **Done:** reúne as atividades finalizadas.

As atividades podem ser atribuídas aos integrantes responsáveis por meio das Issues do GitHub. Dessa forma, o quadro permite identificar tanto o responsável por cada tarefa quanto o seu estado atual.

O processo de desenvolvimento é realizado de forma incremental. Inicialmente são definidos os requisitos e demais elementos da solução. Em seguida, os artefatos são produzidos e revisados pela equipe, enquanto o código e os demais componentes da aplicação são desenvolvidos e integrados ao projeto.

### Organização das Atividades

As atividades do projeto são distribuídas de acordo com as etapas de desenvolvimento e documentação. Entre os principais artefatos e atividades previstos estão:

- Documentação de Contexto;
- Especificação do Projeto;
- Metodologia;
- Projeto de Interface;
- Arquitetura da Solução;
- Template Padrão da Aplicação;
- Programação de Funcionalidades;
- Plano de Testes de Software;
- Plano de Testes de Usabilidade;
- demais documentos e artefatos necessários para a finalização do projeto.

A organização dessas atividades permite que os integrantes trabalhem de forma paralela em diferentes partes da solução, mantendo os artefatos integrados por meio do repositório do GitHub.

## Ferramentas

As principais ferramentas utilizadas pela equipe no desenvolvimento e gerenciamento do projeto são apresentadas a seguir.

| Ferramenta | Utilização no projeto |
| :--- | :--- |
| **Git** | Controle de versão dos arquivos e acompanhamento das alterações realizadas no projeto |
| **GitHub** | Hospedagem do repositório, colaboração, Issues, documentação e controle do código-fonte |
| **GitHub Projects** | Gerenciamento das atividades e acompanhamento do projeto por meio do quadro Kanban |
| **Visual Studio Code** | Desenvolvimento e edição dos arquivos e códigos da aplicação |
| **Figma** | Desenvolvimento dos wireframes, protótipos e elementos da interface |
| **WhatsApp** | Comunicação e alinhamento das atividades entre os integrantes da equipe |

As ferramentas foram selecionadas considerando a disponibilidade de recursos adequados para o desenvolvimento do projeto, a possibilidade de colaboração entre os integrantes e a integração entre controle de versão, documentação e gerenciamento das atividades.

O uso integrado dessas ferramentas permite que a equipe mantenha os artefatos centralizados no GitHub, acompanhe as atividades pelo GitHub Projects e desenvolva os componentes da aplicação utilizando o ambiente de desenvolvimento definido para o projeto.
