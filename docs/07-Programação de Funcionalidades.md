# Programação de Funcionalidades

**Pré-requisitos:** Especificação do Projeto, Projeto de Interface, Metodologia, Arquitetura da Solução.

Nesta etapa, é apresentado o mapeamento entre os Requisitos Funcionais (RF) e Não Funcionais (RNF) definidos na **Especificação do Projeto** e os artefatos de código desenvolvidos nas etapas de implementação do projeto **Não Joga Fora** (aplicativo mobile em **React Native** e backend em **NestJS + MongoDB**).

---

## 1. Mapeamento de Requisitos 

| Requisito Atendido | Artefatos Criados | Estrutura de Dados / Persistência | Instruções para Acesso e Teste |
| :--- | :--- | :--- | :--- |
| **RF-001:** Cadastro de Usuários<br>**RF-002:** Autenticação e Perfil<br>**RF-003:** Concessão de 10 Fichas Iniciais<br>**RF-005:** Validação de Acesso | `src/screens/RegisterScreen.jsx`<br>`src/screens/LoginScreen.jsx`<br>`src/screens/ProfileScreen.jsx`<br>`src/contexts/AuthContext.jsx`<br>`backend/src/auth/*`<br>`backend/src/users/*` | **MongoDB:** Coleção `Users`<br>**Estado Global:** `AuthContext`<br>**Storage Local:** `@NaoJogaFora:token` (AsyncStorage) | 1. Abrir o aplicativo móvel.<br>2. Acessar a tela de Cadastro e registrar um novo usuário informando nome, e-mail, senha e endereço/CEP.<br>3. Confirmar a concessão automática de 10 fichas iniciais no perfil.<br>4. Realizar o login e verificar as informações de perfil. |
| **RF-004:** Cadastro de Doações (Categorias, Fotos e Validade com Alerta) | `src/screens/CreateDonationScreen.jsx`<br>`src/components/DonationForm.jsx`<br>`backend/src/donations/*` | **MongoDB:** Coleção `Donations` | 1. Clicar em "Anunciar Doação".<br>2. Preencher título, descrição, categoria e anexar fotos.<br>3. Para a categoria alimentos/higiene, informar a data de validade e observar o selo visual de "Resgate Urgente" ativado automaticamente para prazos curtos. |
| **RF-006:** Listagem e Filtros de Doações/Demandas<br>**RF-010:** Cálculo de Distância Estimada | `src/screens/HomeScreen.jsx`<br>`src/components/DonationCard.jsx`<br>`src/services/locationService.js`<br>`backend/src/donations/*` | **MongoDB:** Coleção `Donations`<br>**Serviço:** API do Expo Location | 1. Navegar pelo feed da tela inicial.<br>2. Utilizar os filtros no topo da tela para filtrar por categoria, urgência e localização.<br>3. Verificar a indicação em quilômetros até o local de retirada de cada item. |
| **RF-007:** Solicitação de Resgate<br>**RF-008:** Exigência de Ficha (< 48h)<br>**RF-009:** Resgate Gratuito (> 48h) | `src/screens/DonationDetailsScreen.jsx`<br>`src/contexts/TokenContext.jsx`<br>`backend/src/transactions/*` | **MongoDB:** Coleção `Transactions` e atualização em `Users` | 1. Selecionar um item recém-anunciado (< 48h) e solicitar o resgate, confirmando o débito de 1 ficha do saldo.<br>2. Selecionar um item cadastrado há mais de 48h sem solicitações e confirmar que o resgate é efetuado sem consumo de fichas. |
| **RF-011:** Mural de Demandas com Raio Geográfico | `src/screens/DemandsScreen.jsx`<br>`src/screens/CreateDemandScreen.jsx`<br>`backend/src/demands/*` | **MongoDB:** Coleção `Demands` | 1. Acessar o "Mural de Demandas".<br>2. Criar uma nova solicitação de item ajustando a barra de raio de alcance (km).<br>3. Confirmar a exibição da demanda para outros usuários situados dentro do raio delimitado. |
| **RF-012:** Histórico de Doações e Fichas | `src/screens/HistoryScreen.jsx`<br>`backend/src/history/*` | **MongoDB:** Coleções `Transactions` e `Donations` | 1. Acessar a aba "Histórico" no menu principal ou perfil.<br>2. Consultar o extrato de doações efetuadas, itens resgatados e entradas/saídas no saldo de fichas. |
| **RF-013:** Avaliações entre Usuários<br>**RF-015:** Recompensa de Fichas por Doação Concluída | `src/screens/RatingScreen.jsx`<br>`src/components/RatingModal.jsx`<br>`backend/src/ratings/*` | **MongoDB:** Coleção `Ratings` | 1. Finalizar o resgate de um item.<br>2. Atribuir uma nota (estrelas) e um comentário para o usuário parceiro.<br>3. Verificar no extrato do doador o crédito de fichas de recompensa concedido pela doação concluída. |
| **RF-014:** Leitura de QR Code para Validação de Resgate/Entrega | `src/screens/QRCodeScannerScreen.jsx`<br>`src/components/QRCodeGenerator.jsx` | Módulo de Câmera (Expo Camera / BarCodeScanner) | 1. No ponto de encontro, o doador exibe o QR Code gerado na tela do item.<br>2. O receptor abre a funcionalidade "Escanear QR Code" no app e aponta a câmera.<br>3. Confirmar a leitura, a mudança de status do item para "Doado" e a conclusão do resgate. |
| **RNF-001 a RNF-012:** Responsividade, Segurança e Arquitetura | Arquitetura geral do app móvel e API backend | **Stack:** React Native Paper, React Navigation, Context API, NestJS, MongoDB (Mongoose), JWT, bcrypt | 1. Testar o tempo de resposta nas requisições da API (limite de até 3s).<br>2. Confirmar a proteção de rotas privadas por token JWT e criptografia de senhas (bcrypt).<br>3. Validar a navegação fluida e o layout responsivo em dispositivos Android e iOS. |

---

## 2. Estrutura de Dados (MongoDB JSON Schemas)

Abaixo estão detalhadas as estruturas de dados modeladas no backend em NestJS utilizando Mongoose e persistidas no banco de dados MongoDB:

### Coleção de Usuários (`Users`)
```json
[
  {
    "_id": "60d5ec49f1b2c12d881e4001",
    "nome": "Marina Silva",
    "email": "marina@email.com",
    "senhaHash": "$2b$10$e8T1A...",
    "endereco": {
      "cep": "30100-000",
      "coordenadas": {
        "latitude": -19.9167,
        "longitude": -43.9345
      }
    },
    "saldoFichas": 10,
    "avaliacaoMedia": 4.9,
    "criadoEm": "2026-09-24T10:00:00Z"
  }
]
```
### Coleção de Doações (`Donations`)
```json
[
  {
    "_id": "60d5ec49f1b2c12d881e4002",
    "titulo": "Pacote de Arroz 5kg",
    "descricao": "Pacote lacrado, dentro do prazo de validade",
    "categoria": "alimentos",
    "fotos": ["https://servidor.com/imagem1.jpg"],
    "validade": "2026-10-15T00:00:00Z",
    "statusUrgencia": true,
    "estadoConservacao": "Novo",
    "doadorId": "60d5ec49f1b2c12d881e4001",
    "status": "DISPONIVEL",
    "dataPublicacao": "2026-09-24T10:00:00Z"
  }
]
```
### Coleção do Mural de Demandas (`Demands`)
```json
[
  {
    "_id": "60d5ec49f1b2c12d881e4003",
    "solicitanteId": "60d5ec49f1b2c12d881e4001",
    "titulo": "Roupas infantis de frio (tamanho 4 a 6)",
    "categoria": "roupas",
    "descricao": "Preciso de agasalhos ou blusas de frio seminovas para doação na comunidade",
    "raioAlcanceKm": 5,
    "status": "ABERTO",
    "dataCriacao": "2026-09-24T12:00:00Z"
  }
]
```
---

## 3. Evidências de Planejamento e Acompanhamento

> **Nota:** Como a etapa atual contempla o planejamento técnico e a documentação dos artefatos (com desenvolvimento do código previsto a partir de outubro), as evidências abaixo registram a organização das tarefas e o histórico de commits da documentação do projeto.

### Quadro Visual de Tarefas (GitHub Projects)

![Planejamento no GitHub Projects](./img/quadro-kanban.png)

*Figura 1: Backlog de tarefas e planejamento do desenvolvimento por integrante no GitHub Projects.*

---

### Gráfico de Contribuições e Histórico de Commits

![Histórico de Commits da Documentação](./img/historico-commits.png)

*Figura 2: Registro de commits e contribuição dos membros na elaboração dos documentos da solução.*
