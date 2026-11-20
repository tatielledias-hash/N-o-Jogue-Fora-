# Programação de Funcionalidades

**Pré-requisitos:** Especificação do Projeto, Projeto de Interface, Metodologia, Arquitetura da Solução.

Nesta etapa, é apresentado o mapeamento entre os Requisitos Funcionais (RF) e Não Funcionais (RNF) definidos na **Especificação do Projeto** e os artefatos de código desenvolvidos nas etapas de implementação do projeto **Não Joga Fora** (aplicativo mobile em **React Native** e backend em **NestJS + MongoDB**).

---

## 1. Mapeamento de Requisitos 

| Requisito Atendido | Artefatos Criados | Estrutura de Dados / Persistência | Instruções para Acesso e Teste |
| :--- | :--- | :--- | :--- |
| **RF-001:** Cadastro de Usuários<br>**RF-002:** Autenticação e Perfil<br>**RF-003:** Concessão de 10 Fichas Iniciais<br>**RF-005:** Validação de Acesso | `src/mobile/src/screens/Cadastro.tsx`<br>`src/mobile/src/screens/Login.tsx`<br>`src/mobile/src/screens/Perfil.tsx`<br>`src/mobile/src/screens/EditarPerfil.tsx`<br>`src/backend/src/auth/*`<br>`src/backend/src/usuarios/*`| **SQLite:** Tabela de Usuários (`usuarios`)<br>**Autenticação:** Token JWT (`JwtAuthGuard`) | 1. Abrir o aplicativo móvel.<br>2. Acessar a tela de Cadastro e registrar um novo usuário informando nome, e-mail, senha e localização.<br>3. Confirmar a concessão automática de 10 fichas iniciais no perfil.<br>4. Realizar o login e verificar/editar as informações de perfil. |
| **RF-004:** Cadastro de Doações (Categorias, Fotos e Validade com Alerta) | `src/mobile/src/screens/CadastrarDoacaoScreen.tsx`<br>`src/mobile/src/screens/EditarDoacaoScreen.tsx`<br>`src/mobile/src/screens/MinhasDoacoesScreen.tsx`<br>`src/backend/src/itens/*` | **SQLite:** Tabela de Itens (`itens`) | 1. Clicar em "Cadastrar nova doação".<br>2. Preencher título, descrição, categoria e anexar fotos.<br>3. Para itens perecíveis, informar a data de validade e observar o alerta visual de urgência para prazos curtos. |
| **RF-006:** Listagem e Filtros de Doações/Demandas<br>**RF-010:** Cálculo de Distância Estimada | `src/mobile/src/screens/InicioScreen.tsx`<br>`src/mobile/src/screens/CatalogoScreen.tsx`<br>`src/mobile/src/services/*`<br>`src/backend/src/itens/*` | **SQLite:** Tabela de Itens (`itens`)<br>**Serviço:** Geolocalização (`expo-location`) | 1. Navegar pelo catálogo na tela inicial.<br>2. Utilizar os filtros para buscar por categoria, urgência e proximidade.<br>3. Verificar a indicação em quilômetros até o local de retirada de cada item. |
| **RF-007:** Solicitação de Resgate<br>**RF-008:** Exigência de Ficha (< 48h)<br>**RF-009:** Resgate Gratuito (> 48h) | `src/mobile/src/screens/DetalhesDoacaoScreen.tsx`<br>`src/mobile/src/screens/ConfirmarResgateScreen.tsx`<br>`src/mobile/src/screens/DetalhesResgateScreen.tsx`<br>`src/mobile/src/screens/MinhasSolicitacoesScreen.tsx`<br>`src/backend/src/resgates/*` | **SQLite:** Tabelas de Resgates (`resgates`) e Usuários (`usuarios`) | 1. Selecionar um item recém-anunciado (< 48h) e confirmar o resgate, validando a exigência de 1 ficha.<br>2. Selecionar um item cadastrado há mais de 48h sem solicitações e confirmar que o resgate ocorre gratuitamente (0 fichas). |
| **RF-011:** Mural de Demandas com Raio Geográfico | `src/mobile/src/screens/MuralDemandas.tsx`<br>`src/backend/src/demandas/*` | **SQLite:** Tabela de Demandas (`demandas`) | 1. Acessar o "Mural de Demandas".<br>2. Criar uma nova solicitação de item informando descrição e raio de alcance (km).<br>3. Confirmar a exibição da demanda para usuários situados dentro do raio delimitado. |
| **RF-012:** Histórico de Doações e Fichas | `src/mobile/src/screens/HistoricoScreen.tsx`<br>`src/backend/src/resgates/*`<br>`src/backend/src/usuarios/*` | **SQLite:** Tabelas de Resgates (`resgates`), Itens (`itens`) e Usuários (`usuarios`) | 1. Acessar a tela de "Histórico" a partir do perfil ou menu.<br>2. Consultar o extrato de doações efetuadas, itens resgatados e movimentações no saldo de fichas. |
| **RF-013:** Avaliações entre Usuários<br>**RF-015:** Recompensa de Fichas por Doação Concluída | `src/mobile/src/screens/AvaliarUsuarioScreen.tsx`<br>`src/backend/src/avaliacoes/*`<br>`src/backend/src/resgates/*` | **SQLite:** Tabela de Avaliações (`avaliacoes`) e atualização em `usuarios` | 1. Finalizar o resgate de um item.<br>2. Atribuir uma nota (estrelas) e um comentário para o usuário parceiro.<br>3. Verificar no perfil/extrato do doador o crédito automático da ficha de recompensa pela doação concluída. |
| **RF-014:** Leitura de QR Code para Validação de Resgate/Entrega | `src/mobile/src/screens/GeradorQRCode.jsx`<br>`src/mobile/src/screens/LeitorQRCode.jsx`<br>`src/mobile/src/screens/EntregaConfirmadaScreen.tsx`<br>`src/backend/src/resgates/*` | **SQLite:** Tabela de Resgates (`resgates`)<br>**Hardware:** Câmera (`expo-camera`) | 1. No ponto de encontro, o recebedor exibe o QR Code gerado na tela do resgate.<br>2. O doador abre a funcionalidade de leitor de QR Code no app e aponta a câmera.<br>3. Confirmar a leitura, a mudança de status do resgate/item para "Concluído" e o redirecionamento para a tela de confirmação. |
| **RNF-001 a RNF-012:** Responsividade, Segurança e Arquitetura | Estrutura geral de `src/mobile` e `src/backend` | **Stack:** React Native (Expo), TypeScript, React Native Paper, React Navigation, NestJS, TypeORM, SQLite (`nao_joga_fora.sqlite`), JWT, bcryptjs | 1. Testar o tempo de resposta nas requisições da API REST.<br>2. Confirmar a proteção de rotas privadas por token JWT (`JwtAuthGuard`) e hash de senhas (`bcryptjs`).<br>3. Validar a navegação fluida e o layout responsivo em dispositivos móveis e web. |

---

## 2. Estrutura de Dados (Entidades TypeORM / SQLite)

Abaixo estão detalhadas as principais estruturas de dados modeladas como entidades no backend em NestJS utilizando **TypeORM** e persistidas no banco relacional **SQLite** (`nao_joga_fora.sqlite`)
:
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
