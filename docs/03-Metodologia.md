# Metodologia

A metodologia adotada pela equipe para o desenvolvimento do projeto **Não Joga Fora** utiliza uma abordagem ágil, tendo o **SCRUM** como referência e o **GitHub Projects** como ferramenta para organização e acompanhamento das atividades por meio de um quadro Kanban.

A equipe trabalha de forma colaborativa, com divisão de responsabilidades entre os integrantes. O **GitHub** é utilizado para hospedagem do projeto, controle de versão, documentação e gerenciamento das Issues, enquanto o **GitHub Projects** permite acompanhar o andamento das tarefas até sua conclusão.

## Relação de Ambientes de Trabalho

Os artefatos do projeto serão desenvolvidos utilizando **React Native** como framework principal para a construção da aplicação móvel. Os testes e validações serão realizados em dispositivos móveis físicos e emuladores. A tabela abaixo apresenta os ambientes de trabalho e suas respectivas plataformas:

| Ambiente | Plataforma | Link de Acesso |
|---------------|----------------------------------------------|----------------|
| Design e Prototipação | Figma | https://www.figma.com/design/fS4mbqDZCFOWaZvDYkJWmV/Wireframe---N%25C3%25A3o-Joga-Fora?node-id=0-1&p=f&t=SgA8rHRXj6OhAdTi-0 |
| Documentação do Projeto | Github | https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2026-2-e3-proj-mov-t2-naojogafora |
| Repositório do Código Fonte | Github | https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2026-2-e3-proj-mov-t2-naojogafora/tree/main/src |
| Gerenciamento de Tarefas do Projeto | GitHub Projects | https://github.com/orgs/ICEI-PUC-Minas-PMV-ADS/projects/3004 |
| Hospedagem | ? | - |


## Controle de Versão

A ferramenta de controle de versão adotada no projeto foi o **Git**, com o repositório hospedado no **GitHub**, que também é utilizado para centralizar os arquivos de documentação e os artefatos do projeto. A equipe utiliza o GitHub para facilitar a colaboração entre os integrantes e acompanhar as alterações realizadas durante o desenvolvimento.

O projeto utiliza uma organização de branches para separar a versão estável das alterações que estão em desenvolvimento.

As principais **branches** adotadas são:

- `main`: contém a versão principal e estável do projeto;
- `develop`: utilizada para integração e acompanhamento das alterações em desenvolvimento.

As alterações são integradas à `develop` durante o desenvolvimento e, após revisão e validação, podem ser incorporadas à `main`, que representa a versão estável do projeto.

Os **commits** são utilizados para registrar as alterações realizadas nos arquivos, permitindo acompanhar a evolução do projeto e identificar as contribuições realizadas pelos integrantes da equipe.

### Gerenciamento de Issues

As atividades do projeto são registradas por meio das **Issues do GitHub**, que permitem descrever as tarefas e atribuí-las aos respectivos integrantes da equipe por meio do recurso de *Assignees*.

As Issues são utilizadas em conjunto com o **GitHub Projects**, que permite organizar e acompanhar o andamento das atividades da equipe.


## Gerenciamento de Projeto

A organização do projeto é baseada na colaboração entre os integrantes da equipe e na distribuição de responsabilidades, seguindo os princípios do método ágil **SCRUM**. A equipe utiliza ferramentas de apoio para organizar as atividades, acompanhar seu desenvolvimento e facilitar a comunicação entre os integrantes.

### Divisão de Papéis

Com base na organização de papéis do método ágil **SCRUM**, a equipe será estruturada para garantir uma colaboração eficaz e o alcance dos objetivos do projeto de maneira organizada e coordenada. A abordagem será baseada na distribuição de responsabilidades claras e bem definidas, facilitando o processo de desenvolvimento e a entrega contínua de valor.

A estrutura organizacional da equipe será definida da seguinte forma:

– **Scrum Master:** [a definir pela equipe].
<br>
– **Product Owner:** [a definir pela equipe].
<br>
– **Equipe de Desenvolvimento:** [a definir pela equipe].
<br>
– **Equipe de Design:** [a definir pela equipe].

Cada integrante desempenhará um papel dentro do time, contribuindo para que os diferentes aspectos do desenvolvimento sejam realizados de maneira eficaz e alinhada aos objetivos do projeto. A definição dos papéis será realizada em conjunto pela equipe, considerando as responsabilidades e necessidades do projeto.

### Processo

A equipe utiliza o **GitHub Projects** como ferramenta de gerenciamento do projeto, por meio de um quadro Kanban que permite acompanhar visualmente o andamento das atividades.

As tarefas são organizadas de acordo com os seguintes status:

- **Backlog**: atividades planejadas que ainda não foram iniciadas;
- **To Do**: atividades definidas e prontas para execução;
- **In Progress**: atividades que estão sendo realizadas;
- **In Review**: atividades concluídas que aguardam revisão ou conferência;
- **Done**: atividades finalizadas.

O quadro permite que os integrantes acompanhem o progresso das atividades, identifiquem as tarefas pendentes e visualizem quais atividades estão em execução ou aguardando revisão.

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

Para garantir um desenvolvimento eficiente e colaborativo, a equipe utiliza diversas ferramentas que auxiliam na comunicação, organização, versionamento de código, design e implementação do projeto. Cada ferramenta foi selecionada de acordo com suas funcionalidades e com as necessidades do desenvolvimento da aplicação.

*1. Ferramentas de Desenvolvimento*

> **GitHub**: Plataforma utilizada para hospedagem do repositório, controle de versão e colaboração entre os integrantes da equipe. O GitHub também é utilizado para armazenamento da documentação, gerenciamento das Issues e acompanhamento das atividades por meio do GitHub Projects.

> **Node.js**: Plataforma JavaScript utilizada para a execução do código no lado do servidor. Sua utilização possibilita o desenvolvimento do backend e a comunicação entre a aplicação e os demais componentes do sistema.

> **React Native**: Framework utilizado para o desenvolvimento da aplicação móvel. Permite a criação da aplicação para diferentes plataformas utilizando uma base de código compartilhada, contribuindo para a otimização do desenvolvimento.

> **Expo & Expo Go**: Ferramentas utilizadas em conjunto com o React Native para facilitar o desenvolvimento e os testes da aplicação móvel. O Expo fornece recursos para o desenvolvimento, enquanto o Expo Go permite executar e testar a aplicação diretamente em dispositivos móveis.

> **Visual Studio Code (VS Code)**: Editor de código utilizado pela equipe para desenvolvimento e edição dos arquivos da aplicação. A ferramenta oferece suporte às tecnologias utilizadas no projeto e integração com recursos de controle de versão.

*2. Ferramentas de Comunicação e Gestão de Projetos*

> **Microsoft Teams**: Ferramenta utilizada para comunicação entre os integrantes da equipe, permitindo reuniões, chamadas de vídeo, conversas e compartilhamento de arquivos relacionados ao projeto.

> **WhatsApp**: Utilizado como canal complementar de comunicação entre os integrantes, permitindo alinhamentos rápidos, troca de informações e acompanhamento das atividades.

> **GitHub Projects (Quadro Kanban)**: Utilizado para o gerenciamento das atividades do projeto. O quadro permite organizar as tarefas de acordo com seus respectivos status, possibilitando acompanhar visualmente o andamento do trabalho da equipe.

*3. Ferramentas de Design e Prototipagem*

> **Figma**: Ferramenta utilizada para criação dos wireframes, protótipos e elementos da interface da aplicação. Também permite a colaboração entre os integrantes durante o desenvolvimento das propostas visuais.

> **Canva**: Utilizado para criação de materiais gráficos, apresentações, logotipo e elementos relacionados à identidade visual do projeto.

*4. Ambiente de Desenvolvimento*

Cada integrante da equipe utiliza seu próprio computador ou notebook como ambiente de desenvolvimento, configurado de acordo com as ferramentas e tecnologias adotadas no projeto. Os ambientes são utilizados para desenvolvimento, testes e manutenção dos artefatos da aplicação.
