# Projeto de Interface

Este documento apresenta o projeto de interface do aplicativo Não Joga Fora, incluindo a descrição da navegação do usuário, o diagrama de fluxo e os wireframes das telas desenvolvidas. O objetivo é demonstrar como a interface contempla os requisitos funcionais, não funcionais e as histórias de usuário definidos na especificação do projeto.

Os wireframes foram elaborados em baixa fidelidade, utilizando escala de cinza e uma organização voltada ao uso em dispositivos móveis. A navegação permite que o mesmo usuário publique doações, solicite resgates, publique demandas e acompanhe suas atividades na plataforma.

## Diagrama de Fluxo

O diagrama representa os principais caminhos de interação do usuário com o aplicativo, desde o cadastro e a autenticação até a publicação de doações e demandas, a solicitação de resgate e a validação da entrega por QR Code. Também contempla a consulta ao perfil, aos históricos e às avaliações.

<p align="center">
  <img src="img/diagrama-fluxo.png" alt="Diagrama de Fluxo" width="650">
</p>

## Wireframes

O wireframe da aplicação pode ser acessado pelo link:

[Wireframe — Não Joga Fora](https://www.figma.com/design/fS4mbqDZCFOWaZvDYkJWmV/Wireframe---N%25C3%25A3o-Joga-Fora?node-id=12-560&t=2olsJ5dpctTGZFa1-0)

## Acesso ao sistema

### Cadastro (RF-001, RF-003, RF-005)

Permite que novos usuários criem uma conta informando nome, e-mail, senha e endereço. O cadastro integra o fluxo de concessão das 10 fichas iniciais, cuja liberação depende da confirmação de acesso.

<p align="center">
  <img src="img/wireframes/cadastro.png" alt="Cadastro" width="280">
</p>

---

### Confirmar e-mail (RF-003, RF-005)

Representa a etapa de confirmação de acesso após o cadastro. Essa confirmação permite liberar as 10 fichas iniciais, conforme a regra de segurança definida para novas contas.

<p align="center">
  <img src="img/wireframes/confirmar-email.png" alt="Confirmar e-mail" width="280">
</p>

---

### Login (RF-002)

Permite que usuários cadastrados acessem o aplicativo utilizando e-mail e senha.

<p align="center">
  <img src="img/wireframes/login.png" alt="Login" width="280">
</p>

---

## Exploração da plataforma

### Tela inicial (RF-006)

Apresenta o ponto de partida da navegação, permitindo acessar as principais funcionalidades do aplicativo, como doações, demandas e perfil.

<p align="center">
  <img src="img/wireframes/tela-inicial.png" alt="Tela inicial" width="280">
</p>

---

### Listagem de doações (RF-006, RF-010)

Permite visualizar os itens disponíveis para doação e utilizar filtros para encontrar opções de interesse. A distância até o local de retirada auxilia a busca por itens próximos ao usuário, atendendo à história de Marina Silva.

<p align="center">
  <img src="img/wireframes/listagem-doacoes.png" alt="Listagem de doações" width="280">
</p>

---

### Detalhes da doação (RF-004, RF-007, RF-010, RF-013)

Apresenta as informações do item, como fotos, categoria e validade, quando aplicável, além da distância até o local de retirada. Permite iniciar a solicitação de resgate e acessar as avaliações do doador, apoiando a decisão do usuário.

<p align="center">
  <img src="img/wireframes/detalhes-doacao.png" alt="Detalhes da doação" width="280">
</p>

---

## Cadastro e acompanhamento de doações

### Cadastrar doação (RF-004)

Permite publicar um item para doação, informando categoria, fotos e validade, quando aplicável. Atende às histórias de usuário relacionadas à publicação de alimentos, objetos, utilidades domésticas e itens que não estão sendo utilizados.

<p align="center">
  <img src="img/wireframes/cadastrar-doacao.png" alt="Cadastrar doação" width="280">
</p>

---

### Minhas doações (RF-004, RF-012)

Reúne as doações publicadas pelo usuário e permite acompanhar seus status e acessar as informações de cada item.

<p align="center">
  <img src="img/wireframes/minhas-doacoes.png" alt="Minhas doações" width="280">
</p>

---

## Fluxo de resgate

### Confirmar resgate (RF-007, RF-008, RF-009)

Apresenta a confirmação da solicitação de resgate. Para doações publicadas há menos de 48 horas, o resgate consome uma ficha por item. Para doações com mais de 48 horas e sem solicitação, o resgate pode ocorrer sem consumo de ficha.

<p align="center">
  <img src="img/wireframes/confirmar-resgate.png" alt="Confirmar resgate" width="280">
</p>

---

### Aviso de saldo insuficiente (RF-008)

Informa que o usuário não possui ficha disponível para concluir um resgate que exige seu consumo.

<p align="center">
  <img src="img/wireframes/aviso-sem-fichas.png" alt="Aviso de saldo insuficiente" width="280">
</p>

---

### Minhas solicitações (RF-007, RF-012)

Permite consultar as solicitações de resgate realizadas pelo usuário e acompanhar seus status, com acesso aos detalhes de cada solicitação.

<p align="center">
  <img src="img/wireframes/minhas-solicitacoes.png" alt="Minhas solicitações" width="280">
</p>

---

### Detalhes do resgate (RF-007, RF-014)

Apresenta as informações de uma solicitação de resgate e permite acessar a etapa de validação da retirada por QR Code.

<p align="center">
  <img src="img/wireframes/detalhes-resgate.png" alt="Detalhes do resgate" width="280">
</p>

---

## Mural de demandas

### Mural de demandas (RF-006, RF-011)

Apresenta os pedidos publicados pelos usuários, permitindo consultar necessidades e identificar oportunidades de doação. A funcionalidade contempla a listagem com filtros e o raio de alcance das demandas.

<p align="center">
  <img src="img/wireframes/mural-demandas.png" alt="Mural de demandas" width="280">
</p>

---

### Publicar demanda (RF-011)

Permite publicar um pedido de item no mural, informando a necessidade e o raio de alcance da publicação. Atende à história de Carlos Eduardo, que deseja solicitar um móvel ou objeto específico.

<p align="center">
  <img src="img/wireframes/publicar-demanda.png" alt="Publicar demanda" width="280">
</p>

---

### Detalhes da demanda (RF-006, RF-011)

Apresenta as informações de um pedido publicado no mural, permitindo compreender a necessidade descrita e avaliar a possibilidade de atendê-la por meio de uma doação.

<p align="center">
  <img src="img/wireframes/detalhes-demanda.png" alt="Detalhes da demanda" width="280">
</p>

---

## Validação da entrega

### QR Code da entrega (RF-014)

Apresenta o QR Code utilizado para confirmar a retirada do item, integrando o fluxo de validação da entrega entre os usuários envolvidos.

<p align="center">
  <img src="img/wireframes/qr-code-entrega.png" alt="QR Code da entrega" width="280">
</p>

---

### Leitor de QR Code (RF-014)

Representa a interface de leitura do QR Code para validar a retirada e a entrega do item. Atende à história de Helena Santos, que deseja confirmar a retirada por QR Code.

<p align="center">
  <img src="img/wireframes/leitor-qr-code.png" alt="Leitor de QR Code" width="280">
</p>

---

### Entrega concluída (RF-014, RF-015)

Apresenta a confirmação de conclusão da entrega após a validação por QR Code. A doação concluída gera a adição automática de uma ficha ao saldo do doador, sem necessidade de uma ação manual.

<p align="center">
  <img src="img/wireframes/entrega-concluida.png" alt="Entrega concluída" width="280">
</p>

---

## Área do usuário e avaliações

### Perfil (RF-002, RF-012, RF-013)

Apresenta a área pessoal do usuário e organiza o acesso às informações de perfil, às doações, às solicitações, aos históricos e às avaliações.

<p align="center">
  <img src="img/wireframes/perfil.png" alt="Perfil" width="280">
</p>

---

### Avaliar usuário (RF-013)

Permite registrar uma avaliação e um feedback sobre o outro usuário após a doação e o resgate. As avaliações recebidas ajudam outros usuários a decidir sobre futuras solicitações, atendendo à história de Marcelo Mendes.

<p align="center">
  <img src="img/wireframes/avaliar-usuario.png" alt="Avaliar usuário" width="280">
</p>

---

## Históricos

### Histórico de doações (RF-012)

Apresenta os registros de doações realizadas pelo usuário, permitindo consultar sua participação na plataforma. Integra o acompanhamento previsto na história de Carlos Eduardo.

<p align="center">
  <img src="img/wireframes/historico-doacoes.png" alt="Histórico de doações" width="280">
</p>

---

### Histórico de resgates (RF-012)

Apresenta os registros de resgates realizados pelo usuário, permitindo consultar os itens recebidos e as informações dessas operações.

<p align="center">
  <img src="img/wireframes/historico-resgates.png" alt="Histórico de resgates" width="280">
</p>

---

### Histórico de fichas (RF-003, RF-008, RF-009, RF-012, RF-015)

Apresenta as movimentações do saldo de fichas, incluindo as 10 fichas iniciais liberadas após a confirmação de acesso, o consumo de uma ficha por item nos resgates que exigem ficha e o recebimento de uma ficha por doação concluída. Os resgates que atendem à regra de isenção não geram débito de ficha.

<p align="center">
  <img src="img/wireframes/historico-fichas.png" alt="Histórico de fichas" width="280">
</p>

---

## Requisitos não funcionais

A organização das telas considera o uso em dispositivos móveis (RNF-001) e orienta a navegação entre as funcionalidades (RNF-009). A repetição de elementos, como campos, botões e barras de navegação, apoia a utilização de componentes reutilizáveis (RNF-006) e a futura construção da interface com React Native Paper (RNF-008).

O desenvolvimento em React Native (RNF-004), o gerenciamento de estado com Context API (RNF-007) e a compatibilidade com Android 10 ou superior e iOS 14 ou superior (RNF-012) serão verificados durante a implementação do aplicativo.

Os requisitos de desempenho (RNF-002), persistência com MongoDB (RNF-003), backend em NestJS (RNF-005), comunicação protegida por JWT (RNF-010) e armazenamento seguro de senhas com bcrypt (RNF-011) dependem da implementação e dos testes do sistema. Os wireframes representam as interfaces e interações planejadas, sem comprovar o funcionamento desses recursos técnicos.

## Observação

As telas foram organizadas seguindo o fluxo de navegação do usuário, desde o acesso inicial até a publicação de doações e demandas, o resgate de itens, a validação da entrega e a consulta de históricos.

O aplicativo não envolve transações financeiras. As fichas seguem as regras de concessão inicial, consumo por resgate, isenção e adição após a confirmação de uma doação concluída. As avaliações são realizadas entre os próprios usuários da plataforma.
