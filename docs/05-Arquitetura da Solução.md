# Arquitetura da Solução

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>

Definição de como o software é estruturado em termos dos componentes que fazem parte da solução e do ambiente de hospedagem da aplicação.

![Arquitetura da Solução](img/02-mob-arch.png)

## Diagrama de Classes

O diagrama de classes ilustra graficamente como será a estrutura do software, e como cada uma das classes da sua estrutura estarão interligadas. Essas classes servem de modelo para materializar os objetos que executarão na memória.

![Diagrama de Classes](img/diagrama-de-classes.png)

As referências abaixo irão auxiliá-lo na geração do artefato “Diagrama de Classes”.

> - [Diagramas de Classes - Documentação da IBM](https://www.ibm.com/docs/pt-br/rational-soft-arch/9.6.1?topic=diagrams-class)
> - [O que é um diagrama de classe UML? | Lucidchart](https://www.lucidchart.com/pages/pt/o-que-e-diagrama-de-classe-uml)

## Modelo ER

O Modelo ER representa através de um diagrama como as entidades (coisas, objetos) se relacionam entre si na aplicação interativa.]

![Modelo ER](img/modelo-er.png) 

As referências abaixo irão auxiliá-lo na geração do artefato “Modelo ER”.

> - [Como fazer um diagrama entidade relacionamento | Lucidchart](https://www.lucidchart.com/pages/pt/como-fazer-um-diagrama-entidade-relacionamento)

## Esquema Relacional

O Esquema Relacional corresponde à representação dos dados em tabelas juntamente com as restrições de integridade e chave primária.

 ![esquema relacional](img/esquema-relacional.png)

As referências abaixo irão auxiliá-lo na geração do artefato “Esquema Relacional”.

> - [Criando um modelo relacional - Documentação da IBM](https://www.ibm.com/docs/pt-br/cognos-analytics/10.2.2?topic=designer-creating-relational-model)

## Modelo Físico

Entregar um arquivo banco.sql contendo os scripts de criação das tabelas do banco de dados. Este arquivo deverá ser incluído dentro da pasta src\bd.

## Tecnologias Utilizadas

Para o desenvolvimento do projeto Não Joga Fora, são utilizadas tecnologias e ferramentas que auxiliam no desenvolvimento, versionamento, documentação e testes da aplicação.

- **React Native**: Framework utilizado para o desenvolvimento da interface da aplicação móvel.

- **NestJS**: Framework utilizado no desenvolvimento do back-end, responsável pela lógica da aplicação, pelo processamento das requisições e pela comunicação com o banco de dados.
  
- **MongoDB**: Banco de dados não relacional utilizado para o armazenamento das informações do sistema.
- **Expo**: Plataforma utilizada para desenvolvimento e testes da aplicação móvel, permitindo visualizar e executar o projeto em dispositivos móveis.

- **Git**: Sistema de controle de versão utilizado para gerenciar e acompanhar as alterações realizadas no projeto.
- **GitHub**: Plataforma utilizada para armazenar e compartilhar os arquivos do projeto, permitindo o versionamento e o trabalho colaborativo entre os integrantes da equipe.

- **Camunda Modeler**: Ferramenta utilizada para criação e modelagem dos processos BPMN do projeto.

A figura a seguir apresenta a interação entre as principais tecnologias utilizadas no projeto Não Joga Fora, demonstrando o fluxo de uma solicitação realizada pelo usuário, seu processamento pela aplicação e o retorno da resposta.

![Arquitetura da Solução](img/05-arquitetura-solucao..jpg)


## Hospedagem

O projeto Não Joga Fora encontra-se em fase de desenvolvimento. O código-fonte e os arquivos do projeto são armazenados e versionados no GitHub, permitindo o trabalho colaborativo entre os integrantes da equipe.

A aplicação móvel está sendo desenvolvida com React Native e Expo, sendo o Expo utilizado para executar e testar a aplicação em dispositivos móveis. O back-end é desenvolvido em NestJS e realiza o processamento das requisições e a comunicação com o banco de dados MongoDB.

A plataforma de hospedagem definitiva será definida pela equipe considerando os seguintes requisitos:

- **Capacidade:** A infraestrutura deverá possuir recursos suficientes para suportar o funcionamento da aplicação e o armazenamento das informações do sistema.

- **Segurança:** A solução de hospedagem deverá contribuir para a proteção dos dados dos usuários e para uma comunicação segura entre a aplicação, o back-end e o banco de dados.

- **Desempenho:** A infraestrutura deverá permitir que as principais operações da aplicação sejam executadas com tempo de resposta adequado, proporcionando uma boa experiência aos usuários.

Até o momento, o desenvolvimento, o versionamento e os testes da aplicação são realizados utilizando as ferramentas definidas pela equipe.

### Lançamento

O projeto Não Joga Fora encontra-se em fase de desenvolvimento e, até o momento, a aplicação ainda não foi disponibilizada publicamente em lojas de aplicativos.

Durante o desenvolvimento, a aplicação móvel é executada e testada utilizando o Expo, permitindo que a equipe acompanhe o funcionamento das funcionalidades implementadas.

Para o lançamento da aplicação, serão considerados os seguintes aspectos:

- **Plataforma:** Definição do meio adequado para disponibilização da aplicação aos usuários.

- **Testes:** Realização de testes das principais funcionalidades antes da disponibilização da aplicação.

- **Suporte e Feedback:** Acompanhamento das avaliações e dos feedbacks dos usuários após o lançamento, permitindo identificar possíveis melhorias e correções.

> **Links Úteis**:
>
> - [Website com GitHub Pages](https://pages.github.com/)
> - [Programação colaborativa com Repl.it](https://repl.it/)
> - [Getting Started with Heroku](https://devcenter.heroku.com/start)
> - [Publicando Seu Site No Heroku](http://pythonclub.com.br/publicando-seu-hello-world-no-heroku.html)

## Qualidade de Software

A qualidade de software é importante para garantir que o sistema Não Joga Fora atenda aos requisitos definidos e proporcione uma experiência adequada aos seus usuários.

Com base na norma ISO/IEC 25010, foram selecionadas características e subcaracterísticas de qualidade consideradas relevantes para o desenvolvimento do projeto. Essas características serão utilizadas como referência durante o desenvolvimento e os testes da aplicação.

| Característica | Subcaracterística | Justificativa | Métrica |
|---|---|---|---|
| Adequação Funcional | Completude funcional | Garantir que as funcionalidades definidas nos requisitos do sistema sejam implementadas. | Percentual de requisitos funcionais implementados e testados. |
| Usabilidade | Operabilidade | Facilitar a utilização das funcionalidades da aplicação, como cadastrar, consultar, solicitar e doar itens. | Percentual de tarefas concluídas com sucesso durante os testes. |
| Confiabilidade | Disponibilidade | Garantir que as principais funcionalidades da aplicação estejam disponíveis para utilização. | Percentual de tempo em que o sistema permanece disponível durante o período de testes. |
| Segurança | Confidencialidade | Proteger os dados dos usuários contra acessos não autorizados. | Quantidade de falhas relacionadas ao acesso não autorizado identificadas nos testes. |
| Eficiência de Desempenho | Comportamento em relação ao tempo | Garantir que as principais operações da aplicação sejam executadas em tempo adequado. | Tempo médio de resposta das principais operações do sistema. |
| Manutenibilidade |Modularidade | Manter a aplicação organizada em componentes e módulos, facilitando alterações, correções e inclusão de novas funcionalidades. | Quantidade de módulos ou componentes que podem ser alterados sem impactar outras partes do sistema.

As métricas definidas permitirão que a equipe acompanhe a qualidade do sistema durante o desenvolvimento, identifique possíveis problemas e realize melhorias antes da disponibilização da aplicação.



> **Links Úteis**:
>
> - [ISO/IEC 25010:2011 - Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models](https://www.iso.org/standard/35733.html/)
> - [Análise sobre a ISO 9126 – NBR 13596](https://www.tiespecialistas.com.br/analise-sobre-iso-9126-nbr-13596/)
> - [Qualidade de Software - Engenharia de Software 29](https://www.devmedia.com.br/qualidade-de-software-engenharia-de-software-29/18209/)
