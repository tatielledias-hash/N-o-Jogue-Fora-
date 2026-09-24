# Programação de Funcionalidades

**Pré-requisitos:** Especificação do Projeto, Projeto de Interface, Metodologia, Arquitetura da Solução.

Nesta etapa, é apresentado o planejamento de mapeamento entre os Requisitos Funcionais (RF) e Não Funcionais (RNF) do projeto **Não Joga Fora** e as estruturas, telas e artefatos de código a serem desenvolvidos nas etapas subsequentes.

---
## 1. Mapeamento de Requisitos x Artefatos Planejados

| Requisito Atendido | Artefatos a Serem Criados (React Native) | Estrutura de Dados / Armazenamento Planejado | Instruções para Futuro Acesso e Teste |
| :--- | :--- | :--- | :--- |
| **RF-001: Gestão de Usuários** *(Cadastro e Perfil)* | `src/screens/RegisterScreen.js`<br>`src/screens/LoginScreen.js`<br>`src/services/auth.js` | AsyncStorage: Chave `@NaoJogaFora:usuarios` | 1. Executar o app via Expo / Metro Bundler.<br>2. Navegar até a tela de Cadastro e criar uma nova conta.<br>3. Checar no AsyncStorage se o perfil foi criado com o saldo inicial de fichas. |
| **RF-002: Publicação de Doações** *(Alimentos e Objetos)* | `src/screens/CreateDonationScreen.js`<br>`src/components/DonationCard.js` | AsyncStorage: Chave `@NaoJogaFora:itens_doacao` | 1. Acessar a aba "Anunciar".<br>2. Preencher título, categoria, foto (via `expo-image-picker`) e localização.<br>3. Confirmar a exibição do card no Feed Principal. |
| **RF-003: Mural de Demandas** *(Pedidos da Comunidade)* | `src/screens/DemandsScreen.js`<br>`src/components/DemandCard.js` | AsyncStorage: Chave `@NaoJogaFora:demandas` | 1. Acessar a aba "Mural de Demandas".<br>2. Publicar um pedido de item específico.<br>3. Verificar a atualização em tempo real da lista pública no aplicativo. |
| **RF-004: Reserva e Sistema de Fichas** | `src/screens/DonationDetailsScreen.js`<br>`src/services/tokens.js` | AsyncStorage: Chaves `@NaoJogaFora:usuarios` e `@NaoJogaFora:fichas` | 1. Abrir os detalhes de uma doação recente.<br>2. Tocar no botão "Reservar com Ficha".<br>3. Validar a redução de 1 ficha no perfil e a alteração do status para "Reservado". |
| **RF-005: Confirmação de Entrega e Avaliação** | `src/screens/MyDonationsScreen.js`<br>`src/components/RatingModal.js` | AsyncStorage: Chaves `@NaoJogaFora:avaliacoes` | 1. Acessar "Minhas Doações/Reservas" e marcar o item como entregue.<br>2. Atribuir nota e avaliação sobre o outro usuário através do modal de feedback. |
| **RNF-001: Geolocalização e Proximidade** | `src/services/location.js` | `expo-location` + AsyncStorage (`@NaoJogaFora:user_coords`) | 1. Conceder permissão de localização no dispositivo/emulador.<br>2. Verificar se as doações exibidas são ordenadas por proximidade geográfica. |

---
> **Links Úteis**:
>
> - [Trabalhando com HTML5 Local Storage e JSON](https://www.devmedia.com.br/trabalhando-com-html5-local-storage-e-json/29045)
> - [JSON Tutorial](https://www.w3resource.com/JSON)
> - [JSON Data Set Sample](https://opensource.adobe.com/Spry/samples/data_region/JSONDataSetSample.html)
> - [JSON - Introduction (W3Schools)](https://www.w3schools.com/js/js_json_intro.asp)
> - [JSON Tutorial (TutorialsPoint)](https://www.tutorialspoint.com/json/index.htm)
