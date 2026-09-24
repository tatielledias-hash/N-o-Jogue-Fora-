# Arquitetura da Solução

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>

Definição de como o software é estruturado em termos dos componentes que fazem parte da solução e do ambiente de hospedagem da aplicação.

![Arquitetura da Solução](img/02-mob-arch.png)

## Diagrama de Classes

O diagrama de classes ilustra graficamente como será a estrutura do software, e como cada uma das classes da sua estrutura estarão interligadas. Essas classes servem de modelo para materializar os objetos que executarão na memória.

As referências abaixo irão auxiliá-lo na geração do artefato “Diagrama de Classes”.

> - [Diagramas de Classes - Documentação da IBM](https://www.ibm.com/docs/pt-br/rational-soft-arch/9.6.1?topic=diagrams-class)
> - [O que é um diagrama de classe UML? | Lucidchart](https://www.lucidchart.com/pages/pt/o-que-e-diagrama-de-classe-uml)

## Modelo ER

O Modelo ER representa através de um diagrama como as entidades (coisas, objetos) se relacionam entre si na aplicação interativa.]

As referências abaixo irão auxiliá-lo na geração do artefato “Modelo ER”.

> - [Como fazer um diagrama entidade relacionamento | Lucidchart](https://www.lucidchart.com/pages/pt/como-fazer-um-diagrama-entidade-relacionamento)

## Esquema Relacional

O Esquema Relacional corresponde à representação dos dados em tabelas juntamente com as restrições de integridade e chave primária.
 
As referências abaixo irão auxiliá-lo na geração do artefato “Esquema Relacional”.

> - [Criando um modelo relacional - Documentação da IBM](https://www.ibm.com/docs/pt-br/cognos-analytics/10.2.2?topic=designer-creating-relational-model)

## Modelo Físico

Entregar um arquivo banco.sql contendo os scripts de criação das tabelas do banco de dados. Este arquivo deverá ser incluído dentro da pasta src\bd.

## Tecnologias Utilizadas

Para o desenvolvimento do projeto Não Joga Fora, são utilizadas tecnologias e ferramentas que auxiliam no desenvolvimento, versionamento, documentação e testes da aplicação.

- **React Native**: Framework utilizado para o desenvolvimento da interface da aplicação móvel.

- **NestJS**: Framework utilizado no desenvolvimento do back-end, responsável pela lógica da aplicação e pela comunicação entre a interface e o banco de dados.
  
- **MongoDB**: Banco de dados não relacional utilizado para o armazenamento das informações do sistema.
- **Expo**: Plataforma utilizada para desenvolvimento e testes da aplicação móvel, permitindo visualizar e executar o projeto em dispositivos móveis.

- **Git**: Sistema de controle de versão utilizado para gerenciar e acompanhar as alterações realizadas no projeto.
- **GitHub**: Plataforma utilizada para armazenar e compartilhar os arquivos do projeto, permitindo o versionamento e o trabalho colaborativo entre os integrantes da equipe.

- **Camunda Modeler**: Ferramenta utilizada para criação e modelagem dos processos BPMN do projeto.

A figura a seguir apresenta a interação entre as principais tecnologias utilizadas no projeto Não Joga Fora, demonstrando o fluxo de uma solicitação realizada pelo usuário, seu processamento pela aplicação e o retorno da resposta.

![Arquitetura da Solução](img/05-arquitetura-solucao..jpg)


## Hospedagem

O projeto Não Joga Fora encontra-se em fase de desenvolvimento. O código-fonte e os arquivos do projeto são armazenados e versionados no GitHub, permitindo o trabalho colaborativo entre os integrantes da equipe.

A aplicação móvel está sendo desenvolvida com React Native e Expo. Durante o desenvolvimento, o Expo é utilizado para executar e testar a aplicação em dispositivos móveis.

O back-end, desenvolvido em NestJS, é responsável pelo processamento das requisições da aplicação e pela comunicação com o banco de dados MongoDB.

A hospedagem definitiva da aplicação será definida pela equipe de acordo com as necessidades técnicas do projeto. Até o momento, o desenvolvimento, o versionamento e os testes da aplicação são realizados utilizando as ferramentas descritas anteriormente.

> **Links Úteis**:
>
> - [Website com GitHub Pages](https://pages.github.com/)
> - [Programação colaborativa com Repl.it](https://repl.it/)
> - [Getting Started with Heroku](https://devcenter.heroku.com/start)
> - [Publicando Seu Site No Heroku](http://pythonclub.com.br/publicando-seu-hello-world-no-heroku.html)

## Qualidade de Software

Conceituar qualidade de fato é uma tarefa complexa, mas ela pode ser vista como um método gerencial que através de procedimentos disseminados por toda a organização, busca garantir um produto final que satisfaça às expectativas dos stakeholders.

No contexto de desenvolvimento de software, qualidade pode ser entendida como um conjunto de características a serem satisfeitas, de modo que o produto de software atenda às necessidades de seus usuários. Entretanto, tal nível de satisfação nem sempre é alcançado de forma espontânea, devendo ser continuamente construído. Assim, a qualidade do produto depende fortemente do seu respectivo processo de desenvolvimento.

A norma internacional ISO/IEC 25010, que é uma atualização da ISO/IEC 9126, define oito características e 30 subcaracterísticas de qualidade para produtos de software.
Com base nessas características e nas respectivas sub-características, identifique as sub-características que sua equipe utilizará como base para nortear o desenvolvimento do projeto de software considerando-se alguns aspectos simples de qualidade. Justifique as subcaracterísticas escolhidas pelo time e elenque as métricas que permitirão a equipe avaliar os objetos de interesse.

> **Links Úteis**:
>
> - [ISO/IEC 25010:2011 - Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models](https://www.iso.org/standard/35733.html/)
> - [Análise sobre a ISO 9126 – NBR 13596](https://www.tiespecialistas.com.br/analise-sobre-iso-9126-nbr-13596/)
> - [Qualidade de Software - Engenharia de Software 29](https://www.devmedia.com.br/qualidade-de-software-engenharia-de-software-29/18209/)
